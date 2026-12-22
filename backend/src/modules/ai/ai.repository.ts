import type { AIJobType } from '../../generated/prisma/enums'
import { prisma } from '../../shared/db/prisma'

type JsonInput = Parameters<typeof prisma.aIJob.create>[0]['data']['input']

export const aiRepository = {
  countRequestedBy(userId: string) {
    return prisma.aIJob.count({ where: { requestedBy: userId } })
  },

  create(boardId: string, requestedBy: string, type: AIJobType, input: JsonInput) {
    return prisma.aIJob.create({ data: { boardId, requestedBy, type, input } })
  },

  findById(jobId: string) {
    return prisma.aIJob.findUnique({ where: { id: jobId } })
  },

  listForBoard(boardId: string) {
    return prisma.aIJob.findMany({
      where: { boardId },
      orderBy: { createdAt: 'desc' },
      take: 10,
    })
  },

  markRunning(jobId: string, attempts: number) {
    return prisma.aIJob.update({
      where: { id: jobId },
      data: { status: 'RUNNING', attempts, error: null },
    })
  },

  markDone(jobId: string, result: JsonInput, undoData: JsonInput) {
    return prisma.aIJob.update({
      where: { id: jobId },
      data: { status: 'DONE', result, undoData, error: null },
    })
  },

  markFailed(jobId: string, error: string) {
    return prisma.aIJob.update({ where: { id: jobId }, data: { status: 'FAILED', error } })
  },

  setResult(jobId: string, result: JsonInput) {
    return prisma.aIJob.update({ where: { id: jobId }, data: { result } })
  },
}
