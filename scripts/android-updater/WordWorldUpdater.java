package com.yct.wordworld;

import android.content.Intent;
import android.content.pm.ApplicationInfo;
import android.content.pm.PackageInfo;
import android.content.pm.PackageManager;
import android.content.pm.Signature;
import android.net.Uri;
import android.os.Build;
import android.os.SystemClock;
import android.provider.Settings;
import androidx.core.content.FileProvider;
import com.getcapacitor.JSObject;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.CapacitorPlugin;
import java.io.File;
import java.io.FileInputStream;
import java.io.FileOutputStream;
import java.io.IOException;
import java.io.InputStream;
import java.net.URL;
import java.security.MessageDigest;
import java.util.concurrent.ExecutorService;
import java.util.concurrent.Executors;
import javax.net.ssl.HttpsURLConnection;

@CapacitorPlugin(name = "WordWorldUpdater")
public class WordWorldUpdater extends Plugin {
    private static final String APP_ID = "com.yct.wordworld";
    private static final String RELEASE_SIGNER = "4e09ffa541c8e97036d4c07dea0fd40ec5a977fbdd25038dd8f1f5433da7d626";
    private static final String RELEASES = "https://github.com/Alioth-31/Word-World/releases/download/";
    private static final int MAX_BYTES = 200 * 1024 * 1024;
    private static final long CACHE_MAX_AGE = 24 * 60 * 60 * 1000L;
    private static final long DOWNLOAD_TIMEOUT = 10 * 60 * 1000L;

    private final ExecutorService worker = Executors.newSingleThreadExecutor();
    private final Object lock = new Object();
    private DownloadJob active;
    private File verified;
    private boolean openingInstaller;

    public static class UpdateFileProvider extends FileProvider {}

    private static final class DownloadJob {
        volatile HttpsURLConnection connection;
        volatile boolean canceled;
    }

    private static final class UpdateError extends IOException {
        final String code;
        UpdateError(String code, String message) {
            super(message);
            this.code = code;
        }
    }

    private File cacheDirectory() {
        return new File(getContext().getCacheDir(), "wordworld-update");
    }

    private File stagedPackage() {
        return new File(cacheDirectory(), "word-world-update.apk");
    }

    @Override
    public void load() {
        File[] files = cacheDirectory().listFiles();
        if (files == null) return;
        long oldest = System.currentTimeMillis() - CACHE_MAX_AGE;
        for (File file : files) {
            if (file.isFile() && file.lastModified() < oldest) file.delete();
        }
    }

    @PluginMethod
    public void download(PluginCall call) {
        String version = call.getString("version", "");
        String url = call.getString("url", "");
        String sha256 = call.getString("sha256", "");
        int size = call.getInt("size", 0);
        int expectedCode = call.getInt("versionCode", 0);
        if (!version.matches("(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)\\.(0|[1-9][0-9]*)") ||
                !url.equals(RELEASES + "v" + version + "/word-world-" + version + ".apk")) {
            call.reject("The APK is outside the stable release source", "SOURCE");
            return;
        }
        if (!sha256.matches("[a-f0-9]{64}") || size < 1 || size > MAX_BYTES ||
                expectedCode < 0 || expectedCode > 2100000000) {
            call.reject("Invalid APK metadata", "INTEGRITY");
            return;
        }

        DownloadJob job = new DownloadJob();
        synchronized (lock) {
            if (active != null || openingInstaller || worker.isShutdown()) {
                call.reject("An update is already in progress", "BUSY");
                return;
            }
            active = job;
            verified = null;
            worker.execute(() -> downloadAndVerify(call, job, url, version, expectedCode, size, sha256));
        }
    }

    private void downloadAndVerify(PluginCall call, DownloadJob job, String url,
            String version, int expectedCode, int size, String sha256) {
        File partial = null;
        try {
            File directory = cacheDirectory();
            if ((!directory.isDirectory() && !directory.mkdirs()) || directory.getUsableSpace() < size) {
                throw new UpdateError("STORAGE", "Insufficient cache space for the APK");
            }
            try {
                partial = File.createTempFile("download-", ".apk", directory);
            } catch (IOException e) {
                throw new UpdateError("STORAGE", "Could not create a temporary APK");
            }
            copyDownload(job, new URL(url), partial, size, sha256);
            checkCanceled(job);
            verifyPackage(partial, version, expectedCode);
            synchronized (lock) {
                checkCanceled(job);
                File ready = stagedPackage();
                if ((ready.exists() && !ready.delete()) || !partial.renameTo(ready)) {
                    throw new UpdateError("STORAGE", "Could not stage the verified APK");
                }
                verified = ready;
                active = null;
            }
        } catch (Exception failure) {
            if (partial != null) partial.delete();
            String code;
            synchronized (lock) {
                code = job.canceled ? "CANCELED" : failure instanceof UpdateError
                    ? ((UpdateError) failure).code : "DOWNLOAD";
                active = null;
            }
            call.reject("APK download or verification failed", code);
            return;
        }
        call.resolve();
    }

    @PluginMethod
    public void restoreDownload(PluginCall call) {
        String version = call.getString("version", "");
        String sha256 = call.getString("sha256", "");
        int size = call.getInt("size", 0);
        int expectedCode = call.getInt("versionCode", 0);
        File apk = stagedPackage();
        if (!apk.isFile() || size < 1 || size > MAX_BYTES || apk.length() != size || !sha256.matches("[a-f0-9]{64}")) {
            call.resolve(new JSObject().put("ready", false));
            return;
        }
        DownloadJob job = new DownloadJob();
        synchronized (lock) {
            if (active != null || openingInstaller || worker.isShutdown()) {
                call.reject("An update is already in progress", "BUSY");
                return;
            }
            active = job;
            verified = null;
            worker.execute(() -> {
                boolean valid = false;
                try {
                    MessageDigest digest = MessageDigest.getInstance("SHA-256");
                    try (InputStream in = new FileInputStream(apk)) {
                        byte[] buffer = new byte[65536];
                        for (int count; (count = in.read(buffer)) != -1;) {
                            checkCanceled(job);
                            digest.update(buffer, 0, count);
                        }
                    }
                    if (sha256.equals(hex(digest.digest()))) {
                        verifyPackage(apk, version, expectedCode);
                        valid = true;
                    }
                } catch (Exception ignored) {
                    // A missing or invalid cache is handled by offering a fresh download.
                }
                synchronized (lock) {
                    valid = valid && !job.canceled;
                    verified = valid ? apk : null;
                    active = null;
                }
                call.resolve(new JSObject().put("ready", valid));
            });
        }
    }

    private void copyDownload(DownloadJob job, URL url, File target, int size, String sha256) throws Exception {
        long start = SystemClock.elapsedRealtime();
        HttpsURLConnection connection = connect(job, url);
        try {
            long length = connection.getContentLengthLong();
            if (length >= 0 && length != size) throw new UpdateError("INTEGRITY", "Unexpected APK length");
            MessageDigest hash = MessageDigest.getInstance("SHA-256");
            try (InputStream in = connection.getInputStream(); FileOutputStream out = new FileOutputStream(target)) {
                byte[] buffer = new byte[65536];
                int received = 0, lastReported = -1;
                for (int count; (count = in.read(buffer)) != -1;) {
                    checkCanceled(job);
                    if (SystemClock.elapsedRealtime() - start > DOWNLOAD_TIMEOUT) throw new IOException("Download timed out");
                    if (count > size - received) throw new UpdateError("INTEGRITY", "APK is larger than expected");
                    try {
                        out.write(buffer, 0, count);
                    } catch (IOException e) {
                        throw new UpdateError("STORAGE", "Could not write the APK");
                    }
                    hash.update(buffer, 0, count);
                    received += count;
                    int percent = (int) (100L * received / size);
                    if (percent != lastReported) {
                        notifyListeners("downloadProgress", new JSObject().put("received", received).put("total", size));
                        lastReported = percent;
                    }
                }
                if (received != size || !sha256.equals(hex(hash.digest()))) {
                    throw new UpdateError("INTEGRITY", "APK SHA-256 or length mismatch");
                }
            }
        } finally {
            disconnect(job, connection);
        }
    }

    private HttpsURLConnection connect(DownloadJob job, URL url) throws IOException {
        String initial = url.toExternalForm();
        for (int redirects = 0; redirects <= 4; redirects++) {
            checkCanceled(job);
            HttpsURLConnection connection = (HttpsURLConnection) url.openConnection();
            connection.setInstanceFollowRedirects(false);
            connection.setConnectTimeout(15000);
            connection.setReadTimeout(15000);
            connection.setRequestProperty("Accept-Encoding", "identity");
            job.connection = connection;
            boolean keep = false;
            try {
                checkCanceled(job);
                int status = connection.getResponseCode();
                if (status == 200) {
                    keep = true;
                    return connection;
                }
                String location = connection.getHeaderField("Location");
                if ((status != 301 && status != 302 && status != 303 && status != 307 && status != 308) || location == null) {
                    throw new IOException("APK server returned HTTP " + status);
                }
                url = new URL(url, location);
                if (!trustedRedirect(url, initial)) throw new UpdateError("SOURCE", "Untrusted APK redirect");
            } finally {
                if (!keep) disconnect(job, connection);
            }
        }
        throw new IOException("Too many APK download redirects");
    }

    private static boolean trustedRedirect(URL url, String initial) {
        if (!"https".equals(url.getProtocol()) || url.getUserInfo() != null || url.getRef() != null ||
                (url.getPort() != -1 && url.getPort() != 443)) return false;
        return url.toExternalForm().equals(initial) || "release-assets.githubusercontent.com".equals(url.getHost()) ||
            "objects.githubusercontent.com".equals(url.getHost());
    }

    private static void disconnect(DownloadJob job, HttpsURLConnection connection) {
        job.connection = null;
        connection.disconnect();
    }

    private static void checkCanceled(DownloadJob job) throws UpdateError {
        if (job.canceled) throw new UpdateError("CANCELED", "APK download canceled");
    }

    private void verifyPackage(File file, String version, int expectedCode) throws Exception {
        PackageManager manager = getContext().getPackageManager();
        int flags = Build.VERSION.SDK_INT >= 28 ? PackageManager.GET_SIGNING_CERTIFICATES : PackageManager.GET_SIGNATURES;
        PackageInfo archive = manager.getPackageArchiveInfo(file.getAbsolutePath(), flags);
        if (archive == null || archive.applicationInfo == null || !APP_ID.equals(archive.packageName)) {
            throw new UpdateError("PACKAGE", "Invalid Word World APK");
        }
        PackageInfo installed = manager.getPackageInfo(APP_ID, flags);
        if (!version.equals(archive.versionName) || versionCode(archive) <= versionCode(installed) ||
                (expectedCode != 0 && versionCode(archive) != expectedCode)) {
            throw new UpdateError("VERSION", "The APK does not have a higher matching version");
        }
        String certificate = signer(archive);
        boolean debug = (getContext().getApplicationInfo().flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0;
        boolean archiveDebug = (archive.applicationInfo.flags & ApplicationInfo.FLAG_DEBUGGABLE) != 0;
        if (certificate == null || !certificate.equals(signer(installed)) || debug != archiveDebug ||
                (!debug && !RELEASE_SIGNER.equals(certificate))) {
            throw new UpdateError("PACKAGE", "APK signer does not match the installed app");
        }
    }

    private static long versionCode(PackageInfo info) {
        return Build.VERSION.SDK_INT >= 28 ? info.getLongVersionCode() : info.versionCode;
    }

    private static String signer(PackageInfo info) throws Exception {
        Signature[] signatures = Build.VERSION.SDK_INT >= 28
            ? (info.signingInfo == null ? null : info.signingInfo.getApkContentsSigners()) : info.signatures;
        if (signatures == null || signatures.length != 1) return null;
        return hex(MessageDigest.getInstance("SHA-256").digest(signatures[0].toByteArray()));
    }

    private static String hex(byte[] bytes) {
        String digits = "0123456789abcdef";
        StringBuilder text = new StringBuilder(bytes.length * 2);
        for (byte value : bytes) {
            text.append(digits.charAt((value & 255) >>> 4));
            text.append(digits.charAt(value & 15));
        }
        return text.toString();
    }

    @PluginMethod
    public void cancelDownload(PluginCall call) {
        cancelActive();
        call.resolve();
    }

    private void cancelActive() {
        HttpsURLConnection connection;
        synchronized (lock) {
            if (active == null) return;
            active.canceled = true;
            connection = active.connection;
        }
        if (connection != null) connection.disconnect();
    }

    @PluginMethod
    public void install(PluginCall call) {
        File apk;
        synchronized (lock) {
            if (active != null || openingInstaller) {
                call.reject("An update is already in progress", "BUSY");
                return;
            }
            apk = verified;
            if (apk == null || !apk.isFile()) {
                call.reject("The verified APK is missing", "MISSING");
                return;
            }
            openingInstaller = true;
        }
        getActivity().runOnUiThread(() -> {
            try {
                if (Build.VERSION.SDK_INT >= 26 && !getContext().getPackageManager().canRequestPackageInstalls()) {
                    Intent settings = new Intent(Settings.ACTION_MANAGE_UNKNOWN_APP_SOURCES, Uri.parse("package:" + APP_ID));
                    getActivity().startActivity(settings);
                    call.resolve(new JSObject().put("status", "permission"));
                    return;
                }
                Uri uri = FileProvider.getUriForFile(getContext(), APP_ID + ".updates", apk);
                Intent install = new Intent(Intent.ACTION_VIEW)
                    .setDataAndType(uri, "application/vnd.android.package-archive")
                    .addFlags(Intent.FLAG_GRANT_READ_URI_PERMISSION);
                getActivity().startActivity(install);
                call.resolve(new JSObject().put("status", "installer"));
            } catch (RuntimeException e) {
                call.reject("Could not open the Android package installer", "INSTALL");
            } finally {
                synchronized (lock) { openingInstaller = false; }
            }
        });
    }

    @Override
    protected void handleOnDestroy() {
        worker.shutdown();
        cancelActive();
    }
}
