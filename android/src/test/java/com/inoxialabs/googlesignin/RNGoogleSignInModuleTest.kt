package com.inoxialabs.googlesignin

import androidx.credentials.exceptions.GetCredentialCancellationException
import androidx.credentials.exceptions.GetCredentialInterruptedException
import androidx.credentials.exceptions.GetCredentialProviderConfigurationException
import androidx.credentials.exceptions.GetCredentialUnsupportedException
import androidx.credentials.exceptions.NoCredentialException
import org.junit.Assert.assertEquals
import org.junit.Assert.assertNull
import org.junit.Test

class RNGoogleSignInModuleTest {
  @Test fun onlyUserCancellationIsNeutral() {
    assertNull(googleFailureCode(GetCredentialCancellationException(), "SIGN_IN_ERROR"))
    assertEquals("NO_CREDENTIAL", googleFailureCode(NoCredentialException(), "SIGN_IN_ERROR"))
    assertEquals("SIGN_IN_ERROR", googleFailureCode(GetCredentialInterruptedException(), "SIGN_IN_ERROR"))
  }

  @Test fun missingProvidersHaveAnActionableCode() {
    for (error in listOf(GetCredentialProviderConfigurationException(), GetCredentialUnsupportedException())) {
      assertEquals("PROVIDER_UNAVAILABLE", googleFailureCode(error, "SIGN_IN_ERROR"))
    }
  }

  @Test fun doesNotExposeProviderMessages() {
    assertEquals("SIGN_OUT_ERROR", googleFailureCode(Exception("private data"), "SIGN_OUT_ERROR"))
  }
}
