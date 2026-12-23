import { doc, getDoc, serverTimestamp, setDoc } from 'firebase/firestore'
import { updateProfile } from 'firebase/auth'
import { db } from './firestore'

const profileRef = (uid) => doc(db, 'users', uid, 'profile', 'main')
const extraKey = (uid) => `memoir-profile-extra-${uid}`

function readLocalExtra(uid) {
  try {
    const raw = localStorage.getItem(extraKey(uid))
    return raw ? JSON.parse(raw) : {}
  } catch {
    return {}
  }
}

function writeLocalExtra(uid, data) {
  try {
    localStorage.setItem(extraKey(uid), JSON.stringify(data))
  } catch {
    // Ignore storage quota issues.
  }
}

export async function loadUserProfile(uid) {
  const snapshot = await getDoc(profileRef(uid))
  const remote = snapshot.exists() ? snapshot.data() : {}
  const local = readLocalExtra(uid)
  return {
    ...local,
    ...remote,
    socialLinks: {
      ...(local.socialLinks || {}),
      ...(remote.socialLinks || {}),
    },
  }
}

export async function saveUserProfile(user, input) {
  const firstName = (input.firstName || '').trim()
  const lastName = (input.lastName || '').trim()
  const combined = `${firstName} ${lastName}`.trim()
  const cleanName = combined || (input.displayName || '').trim()
  if (!cleanName) throw new Error('Enter your first name.')
  if (cleanName.length > 120) throw new Error('Name must be 120 characters or less.')

  const bio = (input.bio || '').trim()
  if (bio.length > 500) throw new Error('Bio must be 500 characters or less.')

  const avatar = input.avatar || null
  if (avatar && avatar.length > 850000) throw new Error('Choose a smaller profile image.')

  let age = null
  if (input.age !== '' && input.age !== null && typeof input.age !== 'undefined') {
    const parsed = Number(input.age)
    if (!Number.isInteger(parsed) || parsed < 13 || parsed > 120) {
      throw new Error('Age must be a whole number between 13 and 120.')
    }
    age = parsed
  }

  const rawSocial = input.socialLinks || {}
  const socialLinks = {
    website: String(rawSocial.website || '').trim(),
    github: String(rawSocial.github || '').trim(),
    linkedin: String(rawSocial.linkedin || '').trim(),
    x: String(rawSocial.x || '').trim(),
    instagram: String(rawSocial.instagram || '').trim(),
  }

  const countryCode = String(input.countryCode || '+91').trim()
  const mobileNumber = String(input.mobileNumber || '').trim()
  const country = String(input.country || '').trim()
  const city = String(input.city || '').trim()
  const timezone = String(input.timezone || '').trim()

  const ref = profileRef(user.uid)
  const previous = await getDoc(ref)
  await updateProfile(user, { displayName: cleanName })

  const createdAt = previous.exists() ? previous.data().createdAt : serverTimestamp()
  const coreFields = {
    displayName: cleanName,
    email: user.email || '',
    bio,
    avatar,
    country,
    city,
    mobileNumber,
    createdAt,
    updatedAt: serverTimestamp(),
  }
  if (age !== null) coreFields.age = age

  const fullFields = {
    ...coreFields,
    firstName,
    lastName,
    countryCode,
    timezone,
    socialLinks,
  }

  try {
    await setDoc(ref, fullFields, { merge: true })
    localStorage.removeItem(extraKey(user.uid))
    return fullFields
  } catch (error) {
    if (error?.code === 'permission-denied') {
      // Live Firestore rules may not yet include the newer profile keys;
      // persist core fields to Firestore and keep extra fields locally until rules are published.
      await setDoc(ref, coreFields, { merge: true })
      writeLocalExtra(user.uid, { firstName, lastName, countryCode, timezone, socialLinks })
      return { ...fullFields, savedPartial: true }
    }
    throw error
  }
}
