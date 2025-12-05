/**
 * Midnight Service - Express API Server
 * 
 * Provides HTTP endpoints for ZK proof generation and verification
 * Implements the API contract defined in api-contract.yaml
 */

import express, { Request, Response, NextFunction } from 'express';
import cors from 'cors';
import dotenv from 'dotenv';
import { ProofGenerator } from './proof-generator';
import { logger } from './logger';

// Load environment variables
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3001;

// Middleware
app.use(cors());
app.use(express.json());

// Request logging middleware
app.use((req: Request, res: Response, next: NextFunction) => {
  logger.info(`${req.method} ${req.path}`);
  next();
});

// Initialize proof generator
const proofGen = new ProofGenerator();

/**
 * Health check endpoint
 * GET /health
 */
app.get('/health', async (req: Request, res: Response) => {
  try {
    const status = proofGen ? 'healthy' : 'not initialized';
    res.status(200).json({
      status,
      timestamp: new Date().toISOString()
    });
  } catch (error: any) {
    logger.error('Health check failed:', error);
    res.status(503).json({
      status: 'unhealthy',
      error: error.message,
      timestamp: new Date().toISOString()
    });
  }
});

/**
 * Create consent proof
 * POST /api/proof/consent/create
 * 
 * Body:
 * {
 *   "user_id": "string",
 *   "consent_data": {
 *     "policy_id": "uuid",
 *     "purposes": ["ml_training"],
 *     "data_types": ["chat_messages"],
 *     "timestamp": "ISO8601"
 *   }
 * }
 */
app.post('/api/proof/consent/create', async (req: Request, res: Response) => {
  try {
    const { user_id, consent_data } = req.body;

    // Validate request
    if (!user_id || !consent_data) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_REQUEST',
          message: 'Missing required fields: user_id, consent_data',
          details: {
            user_id: !user_id ? 'required' : 'provided',
            consent_data: !consent_data ? 'required' : 'provided'
          }
        }
      });
    }

    // Validate consent_data structure
    if (!consent_data.policy_id || !consent_data.purposes || !consent_data.data_types) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_REQUEST',
          message: 'consent_data must include: policy_id, purposes, data_types',
          details: consent_data
        }
      });
    }

    logger.info(`🔐 Creating ZK proof for user: ${user_id}`);
    logger.debug('Consent data:', consent_data);
    
    // Generate ZK proof
    const proof = await proofGen.createConsentProof(user_id, consent_data);
    
    logger.info(`✅ Proof created successfully for user: ${user_id}`);
    
    res.status(201).json({
      success: true,
      proof
    });

  } catch (error: any) {
    logger.error('❌ Proof generation failed:', error);
    
    res.status(500).json({
      success: false,
      error: {
        code: 'PROOF_GENERATION_FAILED',
        message: error.message,
        details: process.env.NODE_ENV === 'development' ? error.stack : undefined
      }
    });
  }
});

/**
 * Verify consent proof
 * POST /api/proof/consent/verify
 * 
 * Body:
 * {
 *   "consent_id": "uuid",
 *   "proof": "0x...",
 *   "commitment": "0x..."
 * }
 */
app.post('/api/proof/consent/verify', async (req: Request, res: Response) => {
  try {
    const { consent_id, proof, commitment } = req.body;
    
    if (!consent_id || !proof) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_REQUEST',
          message: 'Missing required fields: consent_id (userId), proof (purposeId)'
        }
      });
    }

    logger.info(`🔍 Verifying consent for user: ${consent_id}, purpose: ${proof}`);
    
    const result = await proofGen.verifyConsent(consent_id, proof);
    
    res.json({
      success: true,
      ...result
    });

  } catch (error: any) {
    logger.error('❌ Consent verification failed:', error);
    
    res.status(500).json({
      success: false,
      error: {
        code: 'VERIFICATION_FAILED',
        message: error.message
      }
    });
  }
});

/**
 * Get transaction status
 * GET /api/proof/transaction/:txId
 */
app.get('/api/proof/transaction/:txId', async (req: Request, res: Response) => {
  try {
    const { txId } = req.params;
    
    if (!txId) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'INVALID_REQUEST',
          message: 'Transaction ID is required'
        }
      });
    }

    logger.info(`📊 Transaction status requested for: ${txId}`);
    
    // Transaction status querying not yet implemented
    res.json({
      success: true,
      transactionId: txId,
      status: 'submitted',
      message: 'Transaction status querying coming soon'
    });

  } catch (error: any) {
    logger.error('❌ Failed to get transaction status:', error);
    
    res.status(404).json({
      success: false,
      error: {
        code: 'TRANSACTION_NOT_FOUND',
        message: error.message
      }
    });
  }
});

/**
 * Batch consent proof creation (future feature)
 * POST /api/proof/consent/batch
 */
app.post('/api/proof/consent/batch', async (req: Request, res: Response) => {
  res.status(501).json({
    success: false,
    error: {
      code: 'NOT_IMPLEMENTED',
      message: 'Batch proof generation coming soon with Merkle tree optimization'
    }
  });
});

// 404 handler
app.use((req: Request, res: Response) => {
  res.status(404).json({
    success: false,
    error: {
      code: 'NOT_FOUND',
      message: `Route ${req.method} ${req.path} not found`
    }
  });
});

// Error handler
app.use((err: Error, req: Request, res: Response, next: NextFunction) => {
  logger.error('Unhandled error:', err);
  
  res.status(500).json({
    success: false,
    error: {
      code: 'INTERNAL_ERROR',
      message: 'An unexpected error occurred',
      details: process.env.NODE_ENV === 'development' ? err.message : undefined
    }
  });
});

// Start server
async function startServer() {
  try {
    // Initialize proof generator first
    logger.info('🚀 Starting Midnight Service...');
    logger.info('🔌 Initializing proof generator...');
    
    await proofGen.initialize();
    
    logger.info('✅ Proof generator initialized successfully');
    
    // Start Express server
    app.listen(PORT, () => {
      logger.info(`🎉 Midnight service listening on port ${PORT}`);
      logger.info(`📍 Health check: http://localhost:${PORT}/health`);
      logger.info(`📍 Create proof: POST http://localhost:${PORT}/api/proof/consent/create`);
      logger.info('');
      logger.info('🔥 Ready to generate ZK proofs! 🔥');
    });
    
  } catch (error) {
    logger.error('❌ Failed to start server:', error);
    logger.error('');
    logger.error('Common issues:');
    logger.error('  1. Proof server not running (docker compose up)');
    logger.error('  2. CONTRACT_ADDRESS not set in .env');
    logger.error('  3. DEPLOYER_PRIVATE_KEY not set in .env');
    logger.error('  4. Contract not deployed to testnet yet');
    logger.error('');
    logger.error('See DEVELOPER_B_QUICKSTART.md for setup instructions');
    
    process.exit(1);
  }
}

// Start the server
startServer();

export default app;
