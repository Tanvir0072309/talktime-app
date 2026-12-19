// Mock database module
import { jest } from '@jest/globals';
import { PrismaClient } from '@prisma/client';
import { mockDeep, type DeepMockProxy } from 'jest-mock-extended';

export const prisma = mockDeep<PrismaClient>() as DeepMockProxy<PrismaClient>;
export const connectToDatabase: jest.Mock<() => Promise<void>> = jest.fn<() => Promise<void>>();
export const disconnectFromDatabase: jest.Mock<() => Promise<void>> =
  jest.fn<() => Promise<void>>();
