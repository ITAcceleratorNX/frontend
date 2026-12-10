import React from 'react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui';
import LeadForm from './LeadForm.jsx';
import { buildLpWhatsAppLink } from '../constants/whatsappMessages.js';

export default function WhatsAppLeadModal({
  open,
  onOpenChange,
  serviceType = 'individual',
  pageSection = 'whatsapp',
  title = 'Напишем в WhatsApp',
  description = 'Оставьте имя и телефон — заявка уйдёт менеджеру, затем откроется WhatsApp.',
}) {
  const handleSuccess = () => {
    const href = buildLpWhatsAppLink(serviceType);
    onOpenChange?.(false);
    if (href) window.location.href = href;
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="flex max-h-[92dvh] w-[calc(100%-0.75rem)] max-w-none flex-col gap-0 overflow-hidden rounded-3xl border-none p-0 sm:w-full sm:max-w-md">
        <div className="flex flex-1 flex-col gap-4 overflow-y-auto bg-white p-5 sm:gap-5 sm:p-7">
          <DialogHeader className="space-y-1.5 pr-6 text-left sm:space-y-2">
            <DialogTitle className="text-lg font-bold text-[#273655] sm:text-2xl">
              {title}
            </DialogTitle>
            <p className="text-sm text-[#6b7280]">{description}</p>
          </DialogHeader>

          <LeadForm
            serviceType={serviceType}
            pageSection={pageSection}
            formId="whatsapp-lead"
            variant="modal"
            submitLabel="Написать в WhatsApp"
            onSuccess={handleSuccess}
          />
        </div>
      </DialogContent>
    </Dialog>
  );
}
