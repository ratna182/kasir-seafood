import { beforeEach, describe, expect, it, vi } from 'vitest'
import { iminPrinter } from '../imin-sdk'
import { printer } from '..'
import { savePrinterConfig } from '../storage'

describe('jalur print SPP', () => {
  beforeEach(() => {
    localStorage.clear()
    ;(iminPrinter as unknown as { connected: boolean }).connected = false
    window.IMinPrinter = {
      isSupported: () => true,
      connect: vi.fn().mockResolvedValue(false),
      disconnect: vi.fn().mockResolvedValue(undefined),
      print: vi.fn().mockResolvedValue(true),
      printJob: vi.fn().mockResolvedValue(JSON.stringify({ ok: true, status: 'printed', error: null, attempts: 1 })),
      getStatus: vi.fn().mockResolvedValue('error'),
    } as unknown as NonNullable<typeof window.IMinPrinter>
  })

  it('mencetak lewat bridge walau connect gagal', async () => {
    const result = await iminPrinter.printJob('job-1', new Uint8Array([0x1b, 0x40]))
    expect(result.ok).toBe(true)
    expect(window.IMinPrinter?.printJob).toHaveBeenCalledOnce()
  })

  it('printReceipt tidak meminta connect sukses lebih dulu', async () => {
    savePrinterConfig({ deviceId: 'imin-built-in', deviceName: 'iMin', width: '58mm', connectionType: 'imin' })
    const result = await printer.printReceipt(new Uint8Array([0x1b, 0x40]), 'job-2')
    expect(result).toMatchObject({ ok: true, status: 'printed' })
    expect(window.IMinPrinter?.printJob).toHaveBeenCalledOnce()
  })
})
