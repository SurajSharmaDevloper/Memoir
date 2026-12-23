const SESSION_KEY = 'memoir-user'
import { onAuthStateChanged } from 'firebase/auth'
import { auth, firebaseSignIn, firebaseSignUp, firebaseSignOut, firebasePasswordReset } from '@/services/firebase/auth'

export function getLocalUser() {
  try {
    const value = localStorage.getItem(SESSION_KEY)
    return value ? JSON.parse(value) : null
  } catch {
    return null
  }
}

export async function signInLocal({ email, password }) {
  if (!email || !password) throw new Error('Email and password are required')
  const firebaseUser = await firebaseSignIn(email, password)
  return saveFirebaseUser(firebaseUser)
}

export async function signUpLocal({ name, email, password }) {
  if (!name || !email || !password) throw new Error('Name, email, and password are required')
  const firebaseUser = await firebaseSignUp(name, email, password)
  return saveFirebaseUser(firebaseUser)
}

export async function signOutLocal() {
  await firebaseSignOut()
  localStorage.removeItem(SESSION_KEY)
}

export function saveFirebaseUser(firebaseUser) {
  const user = {
    uid: firebaseUser.uid,
    name: firebaseUser.displayName || firebaseUser.email?.split('@')[0] || 'Memoir User',
    email: firebaseUser.email,
    photoURL: firebaseUser.photoURL || '',
  }
  localStorage.setItem(SESSION_KEY, JSON.stringify(user))
  return user
}

export function observeAuth(callback, onError) {
  if (!auth) {
    onError?.(new Error('Firebase is not configured. Check your VITE_FIREBASE_* environment variables.'))
    return () => {}
  }
  return onAuthStateChanged(auth, (firebaseUser) => {
    if (firebaseUser) {
      callback(saveFirebaseUser(firebaseUser))
    } else {
      localStorage.removeItem(SESSION_KEY)
      callback(null)
    }
  }, onError)
}

export async function resetPasswordLocal(email) {
  if (!email) throw new Error('Email is required')
  await firebasePasswordReset(email)
}

export function getAuthErrorMessage(error) {
  const code = error?.code || ''
  if (error?.message?.toLowerCase().includes('recaptcha client element has been removed')) {
    return 'Firebase removed its reCAPTCHA verifier before phone verification finished. Open Memoir on an authorized HTTPS domain; phone verification does not work on localhost.'
  }
  if (code === 'auth/configuration-not-found') {
    return 'Firebase Authentication is not configured yet. Enable Email/Password and Google in Firebase Console → Authentication → Sign-in method.'
  }
  if (code === 'auth/unauthorized-domain') {
    return 'This app domain is not authorized in Firebase. Add the hosted app domain under Firebase Console → Authentication → Settings → Authorized domains.'
  }
  if (code === 'auth/invalid-credential' || code === 'auth/wrong-password') {
    return 'The email or password is incorrect.'
  }
  if (code === 'auth/user-not-found') {
    return 'No account exists with this email.'
  }
  if (code === 'auth/email-already-in-use') {
    return 'An account already exists with this email.'
  }
  if (code === 'auth/weak-password') {
    return 'Use a stronger password with at least 6 characters.'
  }
  if (code === 'auth/invalid-email') {
    return 'Enter a valid email address.'
  }
  if (code === 'auth/operation-not-allowed') {
    return 'This sign-in method is not enabled in Firebase Authentication.'
  }
  if (code === 'auth/invalid-phone-number') {
    return 'Enter a valid phone number with its country code, such as +91 98765 43210.'
  }
  if (code === 'auth/invalid-verification-code') {
    return 'That verification code is incorrect. Check the SMS and try again.'
  }
  if (code === 'auth/code-expired') {
    return 'That verification code expired. Request a new code.'
  }
  if (code === 'auth/captcha-check-failed') {
    return 'Phone verification could not be completed. Phone sign-in needs a hosted domain; Firebase does not support it on localhost.'
  }
  if (code === 'auth/invalid-app-credential' || code === 'auth/missing-app-credential') {
    return 'Firebase could not verify this app for phone sign-in. Use an authorized HTTPS domain and try again.'
  }
  if (code === 'auth/too-many-requests' || code === 'auth/quota-exceeded') {
    return 'Too many verification attempts. Wait before requesting another code.'
  }
  if (code === 'auth/popup-closed-by-user') {
    return 'Google sign-in was cancelled.'
  }
  if (code === 'auth/popup-blocked') {
    return 'Your browser blocked the Google sign-in popup.'
  }
  return error?.message || 'Authentication failed. Please try again.'
}
