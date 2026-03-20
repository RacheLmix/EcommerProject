import { useState, useRef } from 'react'

export const useNotification = () => {
  const [notif, setNotif] = useState({
    status: 'idle',
    type: 'success',
    message: ''
  })

  const queueRef = useRef([])
  const isProcessingRef = useRef(false)

  const processQueue = () => {
    if (queueRef.current.length === 0) {
      isProcessingRef.current = false
      setNotif(prev => ({ ...prev, status: 'idle' }))
      return
    }

    isProcessingRef.current = true
    const nextNotif = queueRef.current.shift()

    setNotif({
      status: 'active',
      type: nextNotif.type,
      message: nextNotif.message
    })

    setTimeout(() => {
      setNotif(prev => ({ ...prev, status: 'exit' }))
      setTimeout(() => {
        processQueue()
      }, 600)
    }, 3000)
  }

  const show = (type, message) => {
    queueRef.current.push({ type, message })

    if (!isProcessingRef.current) {
      processQueue()
    }
  }

  const success = (message) => show('success', message)
  const error = (message) => show('error', message)

  return {
    notif,
    success,
    error
  }
}
