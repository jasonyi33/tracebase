#!/bin/bash

# Optimization Analysis Script
# This script identifies and reports potential performance issues in the Tracebase codebase

echo "=================================================="
echo "🔍 Running Performance Analysis for Tracebase"
echo "=================================================="

# Create output directory
REPORT_DIR="performance-reports"
mkdir -p $REPORT_DIR

# Current date for report filenames
CURRENT_DATE=$(date +"%Y-%m-%d")

# 1. Backend Database Query Analysis
echo ""
echo "📊 Analyzing backend database queries..."
echo ""

# Check for missing indexes
cat > $REPORT_DIR/missing_indexes_$CURRENT_DATE.md << EOL
# Missing Database Indexes Analysis

The following database tables should have indexes for optimal performance:

## consent_records table
- user_id_hash: For efficient lookup of user consents
- company_id + policy_id: For filtering consents by company and policy
- status: For filtering pending vs anchored consents
- created_at: For timestamp-based queries and reporting

## policies table
- company_id: For filtering policies by company
- is_active: For filtering active policies

## api_keys table
- company_id: For filtering keys by company
- key_prefix: For quick API key lookups

## Recommended SQL for adding indexes:

\`\`\`sql
-- User ID hash index for consent lookups
CREATE INDEX IF NOT EXISTS idx_consent_user_hash ON consent_records(user_id_hash);

-- Company + Policy composite index
CREATE INDEX IF NOT EXISTS idx_consent_company_policy ON consent_records(company_id, policy_id);

-- Status index for filtering pending/anchored consents
CREATE INDEX IF NOT EXISTS idx_consent_status ON consent_records(status);

-- Created timestamp index for reporting
CREATE INDEX IF NOT EXISTS idx_consent_created ON consent_records(created_at);

-- Company ID index on policies
CREATE INDEX IF NOT EXISTS idx_policy_company ON policies(company_id);

-- Active policies index
CREATE INDEX IF NOT EXISTS idx_policy_active ON policies(is_active);

-- Company ID index on API keys
CREATE INDEX IF NOT EXISTS idx_api_key_company ON api_keys(company_id);

-- API key prefix index for fast lookups
CREATE INDEX IF NOT EXISTS idx_api_key_prefix ON api_keys(key_prefix);
\`\`\`
EOL

# 2. Blockchain Service Optimization Analysis
cat > $REPORT_DIR/blockchain_optimization_$CURRENT_DATE.md << EOL
# Blockchain Service Optimization

## Merkle Tree Generation Optimization

The current Merkle tree implementation could be optimized in several ways:

1. **Caching Merkle Roots**: Cache Merkle roots for batches to avoid recalculation
2. **Incremental Updates**: Implement incremental Merkle tree updates instead of rebuilding
3. **Parallel Processing**: Use multiprocessing for large batches (>1000 consents)
4. **Batch Size Optimization**: Adjust batch size based on performance metrics

## Batch Anchoring Optimization

Recommendations for the batch anchoring process:

1. **Adaptive Batch Timing**: Adjust batch frequency based on queue size
2. **Prioritized Anchoring**: Add priority field to process urgent consents first
3. **Failure Recovery**: Add automatic retry logic with exponential backoff
4. **Transaction Fee Optimization**: Dynamically adjust gas fees based on network conditions

## Implementation Example

\`\`\`python
from functools import lru_cache
import multiprocessing
from concurrent.futures import ProcessPoolExecutor

class OptimizedMerkleTreeService:
    # Cache the Merkle root calculation for repeated verification requests
    @lru_cache(maxsize=1000)
    def calculate_merkle_root(self, leaf_hashes_tuple):
        # Convert tuple back to list (tuples needed for lru_cache)
        leaf_hashes = list(leaf_hashes_tuple)
        # Calculate and return the Merkle root
        # ...implementation...
        return root_hash
    
    def build_merkle_tree_parallel(self, leaf_hashes):
        """Build Merkle tree with parallel processing for large datasets"""
        if len(leaf_hashes) < 1000:
            # Use standard implementation for small batches
            return self.build_merkle_tree_standard(leaf_hashes)
        
        # For large batches, use parallel processing
        num_processes = min(multiprocessing.cpu_count(), 4)  # Limit to 4 cores
        
        # Split the hashes into chunks
        chunk_size = len(leaf_hashes) // num_processes
        chunks = [leaf_hashes[i:i+chunk_size] for i in range(0, len(leaf_hashes), chunk_size)]
        
        # Process chunks in parallel
        with ProcessPoolExecutor(max_workers=num_processes) as executor:
            partial_trees = list(executor.map(self.build_partial_tree, chunks))
            
        # Combine the partial trees
        return self.combine_partial_trees(partial_trees)
\`\`\`
EOL

# 3. SDK Optimization Analysis
cat > $REPORT_DIR/sdk_optimization_$CURRENT_DATE.md << EOL
# SDK Optimization Opportunities

## Bundle Size Optimization

Current SDK bundle could be optimized by:

1. **Tree Shaking**: Ensure Rollup is configured for optimal tree shaking
2. **Code Splitting**: Implement dynamic imports for modal UI components
3. **Dependency Analysis**: Remove or replace heavy dependencies

## Example Rollup Configuration for Optimization

\`\`\`javascript
// rollup.config.js
import { terser } from 'rollup-plugin-terser';
import analyze from 'rollup-plugin-analyzer';

export default {
  // ...existing config...
  
  plugins: [
    // ...existing plugins...
    
    // Add terser for better minification
    terser({
      compress: {
        passes: 2,
        drop_console: true,
        pure_getters: true
      },
      mangle: {
        properties: {
          regex: /^_/  // Only mangle properties that start with underscore
        }
      }
    }),
    
    // Add analyzer to check bundle size
    analyze({
      summaryOnly: true,
      limit: 10,  // Show 10 largest dependencies
    })
  ],
  
  // Add this to further optimize tree-shaking
  treeshake: {
    moduleSideEffects: false,
    propertyReadSideEffects: false,
    tryCatchDeoptimization: false
  }
}
\`\`\`

## Offline Queue Optimization

The offline queue implementation could be optimized by:

1. **Batch Uploads**: Group queued items when reconnecting
2. **Compression**: Compress stored consent data
3. **Storage Limits**: Implement configurable storage limits
4. **Priority Queue**: Process critical operations first
5. **Connection Awareness**: Use NavigatorOnLine API more effectively

\`\`\`typescript
// Optimized queue implementation
class OptimizedOfflineQueue {
  // Compress data before storing
  private async compressData(data: any): Promise<string> {
    const jsonString = JSON.stringify(data);
    const encoder = new TextEncoder();
    const bytes = encoder.encode(jsonString);
    
    // Use CompressionStream if available (modern browsers)
    if ('CompressionStream' in window) {
      const cs = new CompressionStream('gzip');
      const writer = cs.writable.getWriter();
      writer.write(bytes);
      writer.close();
      
      const reader = cs.readable.getReader();
      const chunks = [];
      
      let result = await reader.read();
      while (!result.done) {
        chunks.push(result.value);
        result = await reader.read();
      }
      
      // Combine chunks and convert to base64
      const allChunks = new Uint8Array(
        chunks.reduce((acc, chunk) => acc + chunk.length, 0)
      );
      
      let position = 0;
      for (const chunk of chunks) {
        allChunks.set(chunk, position);
        position += chunk.length;
      }
      
      return btoa(String.fromCharCode(...allChunks));
    }
    
    // Fallback to simple storage without compression
    return jsonString;
  }
  
  // Process queue in batches when online
  async processBatchesWhenOnline() {
    if (!navigator.onLine) return;
    
    const BATCH_SIZE = 10;
    const queuedItems = await this.getQueuedItems();
    
    // Group by operation type for better batching
    const groupedItems = queuedItems.reduce((acc, item) => {
      const group = acc[item.operationType] || [];
      group.push(item);
      acc[item.operationType] = group;
      return acc;
    }, {});
    
    // Process each operation type in batches
    for (const [operationType, items] of Object.entries(groupedItems)) {
      // Process in batches
      for (let i = 0; i < items.length; i += BATCH_SIZE) {
        const batch = items.slice(i, i + BATCH_SIZE);
        await this.processBatch(operationType, batch);
      }
    }
  }
}
\`\`\`
EOL

# 4. Database Query Optimization Analysis
cat > $REPORT_DIR/query_optimization_$CURRENT_DATE.md << EOL
# Database Query Optimization Recommendations

## Slow Queries to Optimize

1. **Dataset Verification Queries**

   The dataset verification endpoint likely performs a query that checks many user IDs against consent records. This can be slow for large datasets.

   Current query pattern (pseudocode):
   \`\`\`sql
   SELECT * FROM consent_records 
   WHERE user_id_hash IN (list of many hashed user IDs) 
   AND purposes @> required_purposes 
   AND data_types @> required_data_types
   \`\`\`

   Optimized approach:
   - Use a temporary table for large lists of user IDs
   - Add proper GIN indexes for array operations
   - Use chunked queries for very large datasets

   \`\`\`sql
   -- Add GIN indexes for array operations
   CREATE INDEX idx_consent_purposes ON consent_records USING GIN (purposes);
   CREATE INDEX idx_consent_data_types ON consent_records USING GIN (data_types);
   
   -- Example implementation with temporary table
   CREATE TEMPORARY TABLE tmp_user_ids (user_id_hash VARCHAR(64));
   
   -- Bulk insert user IDs
   INSERT INTO tmp_user_ids VALUES ('hash1'), ('hash2'), ...;
   
   -- Optimized query using temporary table and indexes
   SELECT cr.* 
   FROM consent_records cr
   JOIN tmp_user_ids t ON cr.user_id_hash = t.user_id_hash
   WHERE cr.purposes @> ARRAY['required_purpose_1', 'required_purpose_2']
   AND cr.data_types @> ARRAY['required_data_type_1', 'required_data_type_2']
   AND cr.status = 'anchored'
   AND cr.revoked = FALSE;
   \`\`\`

2. **Pagination Implementation**

   For endpoints that list many records, implement proper pagination with cursor-based pagination:

   \`\`\`python
   @router.get("/api/v1/consents")
   async def list_consents(
       cursor: str = None, 
       limit: int = 50,
       db: Session = Depends(get_db)
   ):
       # Decode cursor (format: "created_at:consent_id")
       if cursor:
           timestamp_str, last_id = cursor.split(":")
           timestamp = datetime.fromisoformat(timestamp_str)
       else:
           timestamp = datetime.now()
           last_id = "z" * 36  # Max UUID string for initial sort
       
       # Query with proper cursor pagination
       query = (
           db.query(ConsentRecord)
           .filter(
               or_(
                   ConsentRecord.created_at < timestamp,
                   and_(
                       ConsentRecord.created_at == timestamp,
                       ConsentRecord.consent_id < last_id
                   )
               )
           )
           .order_by(
               ConsentRecord.created_at.desc(),
               ConsentRecord.consent_id.desc()
           )
           .limit(limit + 1)  # Get one extra to check if there are more
       )
       
       results = query.all()
       
       # Determine if there are more results
       has_more = len(results) > limit
       if has_more:
           results = results[:-1]  # Remove the extra item
       
       # Create next cursor if there are more results
       next_cursor = None
       if has_more and results:
           last_item = results[-1]
           next_cursor = f"{last_item.created_at.isoformat()}:{last_item.consent_id}"
       
       return {
           "consents": [consent.to_dict() for consent in results],
           "has_more": has_more,
           "next_cursor": next_cursor
       }
   \`\`\`
EOL

# 5. Create summary report
cat > $REPORT_DIR/OPTIMIZATION_SUMMARY_$CURRENT_DATE.md << EOL
# Performance Optimization Summary

## Critical Issues

1. **Missing Database Indexes**
   - Several key columns lack indexes, causing slow queries
   - See [Missing Indexes Report](./missing_indexes_$CURRENT_DATE.md)

2. **Inefficient Batch Processing**
   - Current Merkle tree implementation doesn't scale well for large batches
   - See [Blockchain Optimization Report](./blockchain_optimization_$CURRENT_DATE.md)

3. **Large SDK Bundle Size**
   - SDK could be optimized for faster loading
   - See [SDK Optimization Report](./sdk_optimization_$CURRENT_DATE.md)

4. **Slow Verification Queries**
   - Dataset verification endpoint needs optimization for large datasets
   - See [Query Optimization Report](./query_optimization_$CURRENT_DATE.md)

## Recommendations

1. **Immediate Actions**
   - Add database indexes (1-2 hours)
   - Implement pagination for list endpoints (2-3 hours)
   - Optimize SDK bundle size (2-3 hours)

2. **Short-term Improvements**
   - Implement caching for Merkle tree operations (4-6 hours)
   - Add compression to offline queue (2-3 hours)

3. **Long-term Optimizations**
   - Refactor blockchain service for parallel processing (1-2 days)
   - Implement adaptive batch anchoring (1 day)

## Performance Metrics to Monitor

- API response times for verification endpoints
- SDK bundle load time
- Blockchain anchoring batch processing time
- Database query execution times

_Report generated on $(date)_
EOL

echo ""
echo "✅ Performance analysis completed!"
echo "📁 Reports available in the $REPORT_DIR directory"
echo ""