import { useEffect } from 'react'
import { useScaleStore } from '../stores/scaleStore'

export function useScale() {
  const { setReading, setStatus, reading, status } = useScaleStore()

  useEffect(() => {
    const cleanupWeight = window.api.scale.onWeight((data) => {
      setReading(data)
    })
    const cleanupStatus = window.api.scale.onStatus((data) => {
      setStatus(data)
    })

    window.api.scale.startMock()

    return () => {
      cleanupWeight()
      cleanupStatus()
      window.api.scale.stopMock()
    }
  }, [])

  return { reading, status }
}
