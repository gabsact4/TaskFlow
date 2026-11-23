package com.anonymous.taskfloworchestrator

import android.appwidget.AppWidgetManager
import android.content.ComponentName
import com.facebook.react.ReactPackage
import com.facebook.react.bridge.NativeModule
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.bridge.ReactContextBaseJavaModule
import com.facebook.react.bridge.ReactMethod
import com.facebook.react.bridge.ReadableArray
import com.facebook.react.uimanager.ViewManager
import org.json.JSONArray
import org.json.JSONObject

class TaskFlowWidgetModule(context: ReactApplicationContext) : ReactContextBaseJavaModule(context) {
  override fun getName() = NAME

  @ReactMethod
  fun updateTasks(tasks: ReadableArray) {
    val rows = JSONArray()
    for (index in 0 until tasks.size()) {
      val task = tasks.getMap(index) ?: continue
      rows.put(JSONObject().apply {
        put("title", task.getString("title") ?: "Tarefa")
        put("dueDate", task.getString("dueDate") ?: "")
      })
    }
    reactApplicationContext.getSharedPreferences(PREFERENCES, 0).edit()
      .putString(TASKS, rows.toString()).apply()
    val manager = AppWidgetManager.getInstance(reactApplicationContext)
    val provider = ComponentName(reactApplicationContext, TaskFlowWidgetProvider::class.java)
    TaskFlowWidgetProvider.updateWidgets(reactApplicationContext, manager, manager.getAppWidgetIds(provider))
  }

  companion object {
    const val NAME = "TaskFlowWidget"
    const val PREFERENCES = "taskflow_widget"
    const val TASKS = "tasks"
  }
}

class TaskFlowWidgetPackage : ReactPackage {
  override fun createNativeModules(context: ReactApplicationContext): List<NativeModule> =
    listOf(TaskFlowWidgetModule(context))

  override fun createViewManagers(context: ReactApplicationContext): List<ViewManager<*, *>> = emptyList()
}
