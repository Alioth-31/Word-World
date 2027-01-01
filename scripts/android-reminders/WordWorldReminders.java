package com.yct.wordworld;

import android.Manifest;
import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.ActivityNotFoundException;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import android.net.Uri;
import android.provider.Settings;
import androidx.activity.result.ActivityResult;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
import com.getcapacitor.annotation.ActivityCallback;
import com.getcapacitor.annotation.CapacitorPlugin;
import com.getcapacitor.annotation.Permission;
import com.getcapacitor.annotation.PermissionCallback;
import java.text.SimpleDateFormat;
import java.util.Calendar;
import java.util.Locale;

@CapacitorPlugin(
    name = "WordWorldReminders",
    permissions = @Permission(alias = "notifications", strings = {Manifest.permission.POST_NOTIFICATIONS})
)
public class WordWorldReminders extends Plugin {
    private static final String CHANNEL = "daily-study";
    private static final String ALARM = "com.yct.wordworld.DAILY_STUDY";
    private static final int ID = 854;
    private static final int PREVIEW_ID = 855;
    private static final int DEFAULT_TIME = 20 * 60;

    @PluginMethod
    public void status(PluginCall call) {
        respond(call);
    }

    @PluginMethod
    public void openSettings(PluginCall call) {
        Context context = getContext();
        Intent target;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationManager manager = context.getSystemService(NotificationManager.class);
            NotificationChannel channel = manager.getNotificationChannel(CHANNEL);
            boolean blocked = manager.areNotificationsEnabled() && channel != null
                && channel.getImportance() == NotificationManager.IMPORTANCE_NONE;
            target = new Intent(blocked ? Settings.ACTION_CHANNEL_NOTIFICATION_SETTINGS : Settings.ACTION_APP_NOTIFICATION_SETTINGS)
                .putExtra(Settings.EXTRA_APP_PACKAGE, context.getPackageName());
            if (blocked) target.putExtra(Settings.EXTRA_CHANNEL_ID, CHANNEL);
        } else {
            target = appSettings(context);
        }
        try {
            startActivityForResult(call, target, "settingsResult");
        } catch (ActivityNotFoundException unavailable) {
            try {
                startActivityForResult(call, appSettings(context), "settingsResult");
            } catch (ActivityNotFoundException ignored) {
                call.reject("Notification settings unavailable");
            }
        }
    }

    @ActivityCallback
    private void settingsResult(PluginCall call, ActivityResult result) {
        if (call == null) return;
        JSObject draft = new JSObject();
        draft.put("enabled", call.getBoolean("enabled", false));
        draft.put("hour", call.getString("hour", ""));
        draft.put("minute", call.getString("minute", ""));
        call.resolve(draft);
    }

    private static Intent appSettings(Context context) {
        return new Intent(Settings.ACTION_APPLICATION_DETAILS_SETTINGS, Uri.parse("package:" + context.getPackageName()));
    }

    @PluginMethod
    public void preview(PluginCall call) {
        if (canNotify(getContext()) && showNotification(getContext(), true)) call.resolve();
        else call.reject("Notification unavailable");
    }

    @PluginMethod
    public void configure(PluginCall call) {
        int minute = call.getInt("minute", DEFAULT_TIME);
        if (minute < 0 || minute >= 24 * 60) {
            call.reject("Invalid local time");
            return;
        }
        if (call.getBoolean("enabled", false) && Build.VERSION.SDK_INT >= 33
            && getPermissionState("notifications") != PermissionState.GRANTED) {
            requestPermissionForAlias("notifications", call, "permissionResult");
            return;
        }
        apply(call);
    }

    @PermissionCallback
    private void permissionResult(PluginCall call) {
        apply(call);
    }

    @PluginMethod
    public void setCompleted(PluginCall call) {
        Context context = getContext();
        Calendar now = Calendar.getInstance();
        String today = day(now);
        SharedPreferences prefs = settings(context);
        if (today.equals(call.getString("day"))) {
            prefs.edit().putString("focusDay", today).putString("focus", call.getString("focus", "")).apply();
            if (call.getBoolean("completed", false)) {
                prefs.edit().putString("completed", today).apply();
                context.getSystemService(NotificationManager.class).cancel(ID);
            } else if (today.equals(prefs.getString("completed", ""))) {
                prefs.edit().remove("completed").apply();
            } else if (today.equals(prefs.getString("scheduled", "")) && canNotify(context)
                && alarmIntent(context, PendingIntent.FLAG_NO_CREATE) != null) {
                // Leave today's pending inexact alarm in place when an incomplete task is re-synced.
                call.resolve();
                return;
            }
        }
        schedule(context, now);
        call.resolve();
    }

    private void apply(PluginCall call) {
        Context context = getContext();
        boolean enabled = call.getBoolean("enabled", false);
        settings(context).edit().putBoolean("enabled", enabled).putInt("minute", call.getInt("minute", DEFAULT_TIME)).apply();
        if (!enabled) {
            NotificationManager manager = context.getSystemService(NotificationManager.class);
            manager.cancel(ID);
            manager.cancel(PREVIEW_ID);
        }
        schedule(context, Calendar.getInstance());
        respond(call);
    }

    private void respond(PluginCall call) {
        SharedPreferences prefs = settings(getContext());
        JSObject result = new JSObject();
        result.put("enabled", prefs.getBoolean("enabled", false));
        result.put("minute", prefs.getInt("minute", DEFAULT_TIME));
        result.put("allowed", canNotify(getContext()));
        result.put("scheduled", prefs.getString("scheduled", ""));
        String today = day(Calendar.getInstance());
        result.put("completed", today.equals(prefs.getString("completed", "")));
        result.put("sentToday", today.equals(prefs.getString("sent", "")));
        call.resolve(result);
    }

    private static SharedPreferences settings(Context context) {
        return context.getSharedPreferences("word-world-reminders", Context.MODE_PRIVATE);
    }

    private static String day(Calendar date) {
        SimpleDateFormat format = new SimpleDateFormat("yyyy-MM-dd", Locale.ROOT);
        format.setTimeZone(date.getTimeZone());
        return format.format(date.getTime());
    }

    private static boolean canNotify(Context context) {
        NotificationManager manager = context.getSystemService(NotificationManager.class);
        if (!manager.areNotificationsEnabled()) return false;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel channel = manager.getNotificationChannel(CHANNEL);
            return channel == null || channel.getImportance() != NotificationManager.IMPORTANCE_NONE;
        }
        return true;
    }

    private static PendingIntent alarmIntent(Context context, int flags) {
        Intent intent = new Intent(context, ReminderReceiver.class).setAction(ALARM);
        return PendingIntent.getBroadcast(context, ID, intent, PendingIntent.FLAG_IMMUTABLE | flags);
    }

    private static void schedule(Context context, Calendar now) {
        SharedPreferences prefs = settings(context);
        AlarmManager alarms = context.getSystemService(AlarmManager.class);
        if (!prefs.getBoolean("enabled", false) || !canNotify(context)) {
            PendingIntent existing = alarmIntent(context, PendingIntent.FLAG_NO_CREATE);
            if (existing != null) alarms.cancel(existing);
            prefs.edit().remove("scheduled").apply();
            return;
        }
        int minute = prefs.getInt("minute", DEFAULT_TIME);
        Calendar next = (Calendar) now.clone();
        next.set(Calendar.HOUR_OF_DAY, minute / 60);
        next.set(Calendar.MINUTE, minute % 60);
        next.set(Calendar.SECOND, 0);
        next.set(Calendar.MILLISECOND, 0);
        String today = day(now);
        if (!next.after(now) || today.equals(prefs.getString("completed", "")) || today.equals(prefs.getString("sent", ""))) {
            next.add(Calendar.DATE, 1);
            next.set(Calendar.HOUR_OF_DAY, minute / 60);
            next.set(Calendar.MINUTE, minute % 60);
        }
        prefs.edit().putString("scheduled", day(next)).apply();
        alarms.setAndAllowWhileIdle(AlarmManager.RTC_WAKEUP, next.getTimeInMillis(), alarmIntent(context, 0));
    }

    public static class ReminderReceiver extends BroadcastReceiver {
        @Override
        public void onReceive(Context context, Intent intent) {
            Calendar now = Calendar.getInstance();
            SharedPreferences prefs = settings(context);
            String today = day(now);
            if (ALARM.equals(intent.getAction()) && prefs.getBoolean("enabled", false)
                && today.equals(prefs.getString("scheduled", "")) && !today.equals(prefs.getString("completed", ""))
                && !today.equals(prefs.getString("sent", "")) && canNotify(context)) {
                if (showNotification(context, false)) prefs.edit().putString("sent", today).apply();
            }
            schedule(context, now);
        }

    }

    private static boolean showNotification(Context context, boolean preview) {
        NotificationManager manager = context.getSystemService(NotificationManager.class);
        Notification.Builder notice;
        if (Build.VERSION.SDK_INT >= 26) {
            NotificationChannel channel = new NotificationChannel(CHANNEL, "每日学习", NotificationManager.IMPORTANCE_DEFAULT);
            channel.setDescription("按所选时间提醒今日学习，完成后当天不再发送。");
            manager.createNotificationChannel(channel);
            notice = new Notification.Builder(context, CHANNEL);
            if (preview) notice.setTimeoutAfter(60000L);
        } else {
            notice = new Notification.Builder(context);
        }
        Intent open = context.getPackageManager().getLaunchIntentForPackage(context.getPackageName());
        if (open != null) {
            open.addFlags(Intent.FLAG_ACTIVITY_SINGLE_TOP | Intent.FLAG_ACTIVITY_CLEAR_TOP);
            notice.setContentIntent(PendingIntent.getActivity(context, ID, open, PendingIntent.FLAG_IMMUTABLE));
        }
        SharedPreferences prefs = settings(context);
        String today = day(Calendar.getInstance());
        String focus = today.equals(prefs.getString("focusDay", "")) ? prefs.getString("focus", "") : "";
        String title = "今天的词汇时间到了";
        String text = "从一小组单词开始，按自己的节奏学。";
        if (preview) {
            title = "每日学习提醒 · 预览";
            text = "通知已就绪。完成当天任务后将跳过提醒。";
        } else if ("resume".equals(focus)) {
            title = "接着上次的进度学";
            text = "学习进度已保存，回来完成这一组吧。";
        } else if ("review".equals(focus)) {
            title = "今天有单词待复习";
            text = "先回忆词义，再读一遍真题原句。";
        } else if ("practice".equals(focus)) {
            title = "今天有用法待巩固";
            text = "打开专项练习，复习到期的用法。";
        }
        try {
            manager.notify(preview ? PREVIEW_ID : ID, notice.setSmallIcon(R.drawable.ic_stat_study)
                .setCategory(Notification.CATEGORY_REMINDER)
                .setColor(0xff116751)
                .setVisibility(Notification.VISIBILITY_PRIVATE)
                .setContentTitle(title).setContentText(text)
                .setStyle(new Notification.BigTextStyle().bigText(text))
                .setOnlyAlertOnce(true).setAutoCancel(true).build());
            return true;
        } catch (SecurityException ignored) {
            // Notification permission can change between checking and delivery.
            return false;
        }
    }
}
