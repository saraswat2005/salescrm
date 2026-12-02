import { vi } from "vitest";

// Mock Prisma Client
vi.mock("@prisma/client", () => ({
  PrismaClient: vi.fn().mockImplementation(() => ({
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
      findMany: vi.fn(),
    },
    session: {
      create: vi.fn(),
      findUnique: vi.fn(),
      deleteMany: vi.fn(),
    },
    deal: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    company: {
      findMany: vi.fn(),
      findUnique: vi.fn(),
      create: vi.fn(),
      update: vi.fn(),
    },
    dealEvent: {
      create: vi.fn(),
      findMany: vi.fn(),
    },
    dealCollaborator: {
      create: vi.fn(),
      findMany: vi.fn(),
      delete: vi.fn(),
    },
    alertDismissal: {
      create: vi.fn(),
      findMany: vi.fn(),
      findUnique: vi.fn(),
      delete: vi.fn(),
    },
    passwordResetToken: {
      create: vi.fn(),
      findUnique: vi.fn(),
      delete: vi.fn(),
    },
    $transaction: vi.fn((callback) => callback({
      user: {
        update: vi.fn(),
      },
      passwordResetToken: {
        delete: vi.fn(),
      },
      session: {
        deleteMany: vi.fn(),
      },
    })),
  })),
  Role: {
    manager: "manager",
    rep: "rep",
  },
  DealStage: {
    new: "new",
    qualified: "qualified",
    proposal: "proposal",
    negotiation: "negotiation",
    won: "won",
    lost: "lost",
  },
  DealEventType: {
    created: "created",
    stage_changed: "stage_changed",
    owner_reassigned: "owner_reassigned",
    note: "note",
    reopened: "reopened",
  },
}));

// Mock bcryptjs
vi.mock("bcryptjs", () => ({
  default: {
    hash: vi.fn().mockResolvedValue("hashed_password"),
    compare: vi.fn().mockResolvedValue(true),
  },
  hash: vi.fn().mockResolvedValue("hashed_password"),
  compare: vi.fn().mockResolvedValue(true),
}));

// Mock crypto
vi.mock("crypto", () => ({
  default: {
    randomBytes: vi.fn().mockReturnValue(Buffer.from("mock_random_bytes")),
    createHash: () => ({
      update: vi.fn().mockReturnThis(),
      digest: vi.fn().mockReturnValue("mock_hashed_token"),
    }),
  },
  randomBytes: vi.fn().mockReturnValue(Buffer.from("mock_random_bytes")),
  createHash: () => ({
    update: vi.fn().mockReturnThis(),
    digest: vi.fn().mockReturnValue("mock_hashed_token"),
  }),
}));

// Mock next/headers
vi.mock("next/headers", () => ({
  cookies: vi.fn().mockResolvedValue({
    get: vi.fn().mockReturnValue({ value: "mock_token" }),
    set: vi.fn(),
    delete: vi.fn(),
  }),
}));

// Mock next/server
vi.mock("next/server", () => ({
  NextResponse: {
    json: vi.fn((data, init) => ({ ...data, status: init?.status || 200 })),
  },
}));

// Mock next/navigation
vi.mock("next/navigation", () => ({
  useRouter: () => ({
    push: vi.fn(),
    refresh: vi.fn(),
    back: vi.fn(),
  }),
  useSearchParams: () => ({
    get: vi.fn(),
  }),
  usePathname: vi.fn(),
}));