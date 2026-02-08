# React Native / Hermes
-keep class com.facebook.hermes.unicode.** { *; }
-keep class com.facebook.jni.** { *; }

# React Native Reanimated
-keep class com.swmansion.reanimated.** { *; }
-keep class com.swmansion.worklets.** { *; }

# React Native Screens
-keep class com.swmansion.rnscreens.** { *; }

# MMKV
-keep class com.tencent.mmkv.** { *; }
-keep class com.margelo.nitro.** { *; }

# Notifee
-keep class io.invertase.notifee.** { *; }

# Keep annotations
-keepattributes *Annotation*
-keepattributes SourceFile,LineNumberTable
-keepattributes Signature
-keepattributes Exceptions
