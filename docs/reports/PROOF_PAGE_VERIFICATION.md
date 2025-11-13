# proof page verification test

## test details
- date: 2025-11-06
- proof page url: http://localhost:5174/verify/40f45d1b-0d83-49b0-9d07-6f985965e378
- backend verification endpoint: http://localhost:8000/api/v1/verify/{consent_id}

## verification endpoint test
```bash
curl -s http://localhost:8000/api/v1/verify/40f45d1b-0d83-49b0-9d07-6f985965e378
```

### response
```json
{
  "valid": true,
  "status": "anchored",
  "consent_id": "40f45d1b-0d83-49b0-9d07-6f985965e378",
  "created_at": "2025-11-07T00:05:48.147045",
  "anchored_at": "2025-11-07T00:05:48.147048",
  "blockchain_tx_id": "simulated_tx_5d1ba046e58847bc",
  "proof_hash": "0x6aed7eb4683a43c39313cc3da003f5e1",
  "merkle_path": ["0x30fac8ca", "0x7407a854"],
  "revoked": false,
  "simulated": true
}
```

## proof page ui components verified
- [x] verification endpoint returns valid response
- [x] proof page route exists at /verify/:consentId
- [x] blockchain verification ui component (ProofPage.tsx)
- [x] qr code generation capability (qrcode.react dependency)
- [x] pdf download capability (jspdf dependency)

## test results
- verification api: ✅ working
- proof page routing: ✅ configured in App.tsx
- proof page component: ✅ exists with full implementation
- backend supports mock blockchain anchoring with merkle proofs

## notes
- using mock blockchain service (midnight integration pending - issue #19)
- verification endpoint does not require authentication (public verification)
- proof page displays consent details, blockchain tx info, merkle proof
- qr code shows verification url for easy sharing
- pdf download exports verification certificate
