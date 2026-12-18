package com.inoxialabs.googlesignin

import androidx.credentials.ClearCredentialStateRequest
import androidx.credentials.CredentialManager
import androidx.credentials.CustomCredential
import androidx.credentials.GetCredentialRequest
import androidx.credentials.exceptions.ClearCredentialException
import androidx.credentials.exceptions.GetCredentialCancellationException
import androidx.credentials.exceptions.GetCredentialException
import androidx.credentials.exceptions.GetCredentialProviderConfigurationException
import androidx.credentials.exceptions.GetCredentialUnsupportedException
import androidx.credentials.exceptions.NoCredentialException
import com.facebook.react.bridge.Promise
import com.facebook.react.bridge.ReactApplicationContext
import com.facebook.react.module.annotations.ReactModule
import com.google.android.libraries.identity.googleid.GetSignInWithGoogleOption
import com.google.android.libraries.identity.googleid.GoogleIdTokenCredential
import com.google.android.libraries.identity.googleid.GoogleIdTokenParsingException
import kotlinx.coroutines.CancellationException
import kotlinx.coroutines.CoroutineScope
import kotlinx.coroutines.Dispatchers
import kotlinx.coroutines.SupervisorJob
import kotlinx.coroutines.cancel
import kotlinx.coroutines.launch

@ReactModule(name = RNGoogleSignInModule.NAME)
class RNGoogleSignInModule(context: ReactApplicationContext) : NativeGoogleSignInSpec(context) {
  companion object {
    const val NAME = "RNGoogleSignIn"
  }

  private val scope = CoroutineScope(SupervisorJob() + Dispatchers.Main.immediate)
  private val manager by lazy { CredentialManager.create(reactApplicationContext) }
  private var busy = false

  override fun getName() = NAME

  override fun invalidate() {
    scope.cancel()
    super.invalidate()
  }

  override fun signIn(webClientId: String, promise: Promise) {
    runRequest(promise, "SIGN_IN_ERROR") {
      val activity = reactApplicationContext.currentActivity
      if (activity == null || activity.isFinishing || activity.isDestroyed) {
        throw SignInFailure("NO_PRESENTER")
      }
      if (webClientId.isBlank()) throw SignInFailure("INVALID_CONFIG")

      // An explicit button press must launch only one account chooser.
      val option = GetSignInWithGoogleOption.Builder(webClientId).build()
      val request = GetCredentialRequest.Builder().addCredentialOption(option).build()
      val credential = manager.getCredential(context = activity, request = request).credential
      if (credential !is CustomCredential ||
          credential.type != GoogleIdTokenCredential.TYPE_GOOGLE_ID_TOKEN_CREDENTIAL) {
        throw SignInFailure("INVALID_CREDENTIAL")
      }

      GoogleIdTokenCredential.createFrom(credential.data).idToken
        .takeIf { it.isNotBlank() } ?: throw SignInFailure("INVALID_CREDENTIAL")
    }
  }

  override fun signOut(promise: Promise) {
    runRequest(promise, "SIGN_OUT_ERROR") {
      // Firebase may have restored a session in a fresh process.
      manager.clearCredentialState(ClearCredentialStateRequest())
      null
    }
  }

  private fun runRequest(promise: Promise, fallback: String, action: suspend () -> String?) {
    scope.launch {
      if (busy) {
        promise.reject("IN_PROGRESS", "A Google sign-in operation is in progress.")
        return@launch
      }
      busy = true
      try {
        promise.resolve(action())
      } catch (error: CancellationException) {
        // The React instance was invalidated. This isn't a user cancellation.
        throw error
      } catch (error: Exception) {
        val code = googleFailureCode(error, fallback)
        if (code == null) promise.resolve(null) else promise.reject(code, "Google sign-in failed.")
      } finally {
        busy = false
      }
    }
  }
}

private class SignInFailure(val code: String) : Exception()

internal fun googleFailureCode(error: Exception, fallback: String): String? = when (error) {
  is SignInFailure -> error.code
  is GetCredentialCancellationException -> null
  is NoCredentialException -> "NO_CREDENTIAL"
  is GetCredentialProviderConfigurationException,
  is GetCredentialUnsupportedException -> "PROVIDER_UNAVAILABLE"
  is GoogleIdTokenParsingException -> "INVALID_CREDENTIAL"
  is ClearCredentialException -> "SIGN_OUT_ERROR"
  is GetCredentialException -> "SIGN_IN_ERROR"
  else -> fallback
}
