import { auditRequest } from './brief'

self.onmessage = ({ data }: MessageEvent<string>) => {
  self.postMessage(auditRequest(data))
}
