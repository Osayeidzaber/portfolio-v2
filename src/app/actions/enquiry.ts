"use server"

import { deliverEnquiry, type EnquiryState } from "@/lib/enquiry"

export async function sendEnquiry(_prev: EnquiryState, form: FormData): Promise<EnquiryState> {
  return deliverEnquiry(form)
}
