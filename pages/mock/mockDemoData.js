import demoResponse from '../Data.json'
import { normalizeMockResponse } from './questionNormalizer'

const normalizedDemo = normalizeMockResponse(demoResponse)

export const mockDemoTest = normalizedDemo.test
export const mockDemoAttempt = normalizedDemo.attempt

export default function MockDemoDataPage() {
  return null
}
