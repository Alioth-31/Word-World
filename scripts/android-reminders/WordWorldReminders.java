package com.yct.wordworld;

import android.Manifest;
import android.app.AlarmManager;
import android.app.Notification;
import android.app.NotificationChannel;
import android.app.NotificationManager;
import android.app.PendingIntent;
import android.content.BroadcastReceiver;
import android.content.Context;
import android.content.Intent;
import android.content.SharedPreferences;
import android.os.Build;
import com.getcapacitor.JSObject;
import com.getcapacitor.PermissionState;
import com.getcapacitor.Plugin;
import com.getcapacitor.PluginCall;
import com.getcapacitor.PluginMethod;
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
    private static final int DEFAULT_TIME = 20 * 60;

    @PluginMethod
    public void status(PluginCall call) {
        respond(call);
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
        boolean enabled = call.getBoolean("enabled", false) && canNotify(context);
        settings(context).edit().putBoolean("enabled", enabled).putInt("minute", call.getInt("minute", DEFAULT_TIME)).apply();
        if (!enabled) context.getSystemService(NotificationManager.class).cancel(ID);
        schedule(context, Calendar.getInstance());
        respond(call);
    }

    private void respond(PluginCall call) {
        SharedPreferences prefs = settings(getContext());
        JSObject result = new JSObject();
        result.put("enabled", prefs.getBoolean("enabled", false));
        result.put("minute", prefs.getInt("minute", DEFAULT_TIME));
        result.put("allowed", canNotify(getContext()));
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
                showNotification(context);
                prefs.edit().putString("sent", today).apply();
            }
            schedule(context, now);
        }

        private void showNotification(Context context) {
            NotificationManager manager = context.getSystemService(NotificationManager.class);
            Notification.Builder notice;
            if (Build.VERSION.SDK_INT >= 26) {
                manager.createNotificationChannel(new NotificationChannel(CHANNEL, "每日学习", NotificationManager.IMPORTANCE_DEFAULT));
                notice = new Notification.Builder(context, CHANNEL);
            } else {
                notice = new Notification.Builder(context);
            }
            Intent open = context.getPackageManager().getLaunchIntentForPackage(context.getPackageName());
            if (open != null) notice.setContentIntent(PendingIntent.getActivity(context, ID, open, PendingIntent.FLAG_IMMUTABLE));
            try {
                manager.notify(ID, notice.setSmallIcon(android.R.drawable.ic_popup_reminder)
                    .setContentTitle("今日单词学习").setContentText("打开 Word World，继续今天的学习或复习。")
                    .setAutoCancel(true).build());
            } catch (SecurityException ignored) {
                // The user may revoke notification permission between checking and delivery.
            }
        }
    }
}
