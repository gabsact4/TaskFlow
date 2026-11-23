package com.anonymous.taskfloworchestrator

import android.app.PendingIntent
import android.appwidget.AppWidgetManager
import android.appwidget.AppWidgetProvider
import android.content.ComponentName
import android.content.Context
import android.content.Intent
import android.widget.RemoteViews
import org.json.JSONArray

class TaskFlowWidgetProvider : AppWidgetProvider() {
  override fun onUpdate(context: Context, manager: AppWidgetManager, ids: IntArray) {
    updateWidgets(context, manager, ids)
  }

  companion object {
    fun updateWidgets(context: Context, manager: AppWidgetManager, ids: IntArray) {
      val saved = context.getSharedPreferences(TaskFlowWidgetModule.PREFERENCES, Context.MODE_PRIVATE)
        .getString(TaskFlowWidgetModule.TASKS, "[]")
      val tasks = try { JSONArray(saved) } catch (_: Exception) { JSONArray() }
      val content = if (tasks.length() == 0) {
        "Nenhuma tarefa aberta. Toque para ver o TaskFlow."
      } else {
        (0 until minOf(tasks.length(), 3)).joinToString("\n") { index ->
          val task = tasks.getJSONObject(index)
          val dueDate = task.optString("dueDate")
          "• ${task.optString("title", "Tarefa")}" + if (dueDate.isNotBlank()) " · $dueDate" else ""
        }
      }

      ids.forEach { id ->
        val views = RemoteViews(context.packageName, R.layout.taskflow_widget)
        views.setTextViewText(R.id.widget_tasks, content)
        val launch = context.packageManager.getLaunchIntentForPackage(context.packageName)
          ?: Intent(context, MainActivity::class.java)
        launch.addFlags(Intent.FLAG_ACTIVITY_NEW_TASK or Intent.FLAG_ACTIVITY_CLEAR_TOP)
        val pending = PendingIntent.getActivity(
          context, id, launch,
          PendingIntent.FLAG_UPDATE_CURRENT or PendingIntent.FLAG_IMMUTABLE
        )
        views.setOnClickPendingIntent(R.id.widget_root, pending)
        views.setOnClickPendingIntent(R.id.widget_action, pending)
        manager.updateAppWidget(id, views)
      }
    }
  }
}
