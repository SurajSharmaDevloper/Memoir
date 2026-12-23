import {
  createUserWithEmailAndPassword,
  GoogleAuthProvider,
  signInWithEmailAndPassword,
  signInWithPopup,
  signOut,
  updateProfile,
  sendPasswordResetEmail,
  getAuth,
  RecaptchaVerifier,
  signInWithPhoneNumber,
  linkWithPhoneNumber,
} from 'firebase/auth'
import { app } from './config'

export const auth = app ? getAuth(app) : null

let activePhoneVerifier = null

export async function firebaseSignIn(email, password) {
  const credential = await signInWithEmailAndPassword(auth, email, password)
  return credential.user
}

export async function firebaseSignUp(name, email, password) {
  const credential = await createUserWithEmailAndPassword(auth, email, password)
  if (name) await updateProfile(credential.user, { displayName: name })
  return credential.user
}

export async function firebaseGoogleSignIn() {
  const provider = new GoogleAuthProvider()
  provider.setCustomParameters({ prompt: 'select_account' })
  const credential = await signInWithPopup(auth, provider)
  return credential.user
}

export async function firebaseSignOut() {
  await signOut(auth)
}

export async function firebasePasswordReset(email) {
  await sendPasswordResetEmail(auth, email)
}

export async function sendPhoneVerificationCode(phoneNumber, container, { linkToCurrentUser = false } = {}) {
  clearPhoneVerification()
  const verifier = new RecaptchaVerifier(auth, container, { size: 'normal' })
  activePhoneVerifier = verifier

  try {
    if (linkToCurrentUser) {
      if (!auth.currentUser) throw new Error('Sign in before adding a phone number to your account.')
      return await linkWithPhoneNumber(auth.currentUser, phoneNumber, verifier)
    }
    return await signInWithPhoneNumber(auth, phoneNumber, verifier)
  } catch (error) {
    clearPhoneVerification()
    throw error
  }
}

export async function firebaseConfirmPhoneCode(confirmationResult, code, displayName) {
  const credential = await confirmationResult.confirm(code)
  if (displayName?.trim() && !credential.user.displayName) {
    await updateProfile(credential.user, { displayName: displayName.trim() })
  }
  return credential.user
}

export function clearPhoneVerification() {
  const verifier = activePhoneVerifier
  activePhoneVerifier = null
  if (!verifier) return
  try {
    verifier.clear()
  } catch {
    // Firebase may have already removed the widget after a failed verification.
  }
}
