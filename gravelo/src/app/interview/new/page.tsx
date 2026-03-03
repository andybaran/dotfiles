import { InterviewWizard } from '@/components/interview/InterviewWizard'
import { prisma } from '@/lib/prisma'

export default async function NewInterviewPage() {
  // Create a new interview session on the server
  const customer = await prisma.customer.create({
    data: {
      firstName: 'New',
      lastName: 'Customer',
    },
  })

  const interview = await prisma.interview.create({
    data: {
      customerId: customer.id,
      status: 'in_progress',
    },
  })

  return <InterviewWizard interviewId={interview.id} customerId={customer.id} />
}
