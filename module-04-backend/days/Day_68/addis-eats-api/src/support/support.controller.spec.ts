
import { describe, expect, it, vi } from 'vitest';
import { SupportController } from './support.controller.js';

describe('SupportController privacy', () => {
  it('sends only the customer message to the service', () => {
    const createMessage = vi.fn().mockReturnValue({
      id: 'test-id',
      status: 'PENDING',
    });

    const controller = new SupportController({
      createMessage,
    } as any);

    controller.create({
      message: 'My order is late',
      customerName: 'Test Customer',
      phone: '0912345678',
    });

    expect(createMessage).toHaveBeenCalledOnce();
    expect(createMessage).toHaveBeenCalledWith('My order is late');
    expect(createMessage).not.toHaveBeenCalledWith(
      expect.objectContaining({
        customerName: 'Test Customer',
        phone: '0912345678',
      }),
    );
  });
});
