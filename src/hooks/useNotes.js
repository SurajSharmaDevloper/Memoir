import { useEffect } from 'react'
import { useDispatch, useSelector } from 'react-redux'
import { subscribeNotes } from '@/features/notes/notesThunks'

export function useNotes(userId) {
  const dispatch = useDispatch()
  const notes = useSelector((state) => state.notes)

  useEffect(() => {
    if (!userId) return undefined
    return dispatch(subscribeNotes(userId))
  }, [dispatch, userId])

  return notes
}
