import { useState, useEffect, useRef } from 'react'
import { useParams, Link } from 'react-router-dom'
import { Helmet } from 'react-helmet-async'
import apiClient from '../api/client'
import { logger } from '../utils/logger'
import { ConsentStatus } from '../types'
import { QRCodeSVG } from 'qrcode.react'
import jsPDF from 'jspdf'
import html2canvas from 'html2canvas'

const ProofPage: React.FC = () => {
  const { consentId } = useParams<{ consentId: string }>()
  const [consent, setConsent] = useState<any>(null)
  const [loading, setLoading] = useState<boolean>(true)
  const [error, setError] = useState<string | null>(null)
  const [verifying, setVerifying] = useState<boolean>(false)
  const [generatingPdf, setGeneratingPdf] = useState<boolean>(false)
  const [merkleProofExpanded, setMerkleProofExpanded] = useState<boolean>(false)
  const [verificationResult, setVerificationResult] = useState<{
    verified: boolean
    message: string
  } | null>(null)

  const certificateRef = useRef<HTMLDivElement>(null)

  useEffect(() => {
    const fetchConsent = async () => {
      try {
        if (!consentId) {
          setError('No consent ID provided')
          setLoading(false)
          return
        }

        const response = await apiClient.getConsent(consentId)
        setConsent(response)
        setLoading(false)
      } catch (err: any) {
        setError(err.message || 'Error fetching consent details')
        setLoading(false)
      }
    }

    fetchConsent()
  }, [consentId])

  const handleVerify = async () => {
    try {
      setVerifying(true)
      const response = await apiClient.verifyConsent(consentId || '')

      setVerificationResult({
        verified: response.valid,
        message: response.valid
          ? 'This consent record has been successfully verified on the blockchain.'
          : 'This consent record could not be verified on the blockchain.',
      })

      setVerifying(false)
    } catch (err: any) {
      setVerificationResult({
        verified: false,
        message: `Verification failed: ${err.message}`,
      })
      setVerifying(false)
    }
  }

  const generatePdf = async () => {
    if (!certificateRef.current) return

    try {
      setGeneratingPdf(true)
      const canvas = await html2canvas(certificateRef.current, {
        scale: 2,
        logging: false,
        useCORS: true,
      })

      const imgData = canvas.toDataURL('image/png')
      const pdf = new jsPDF({
        orientation: 'portrait',
        unit: 'mm',
        format: 'a4',
      })

      const imgWidth = 210 // A4 width in mm
      const imgHeight = (canvas.height * imgWidth) / canvas.width

      pdf.addImage(imgData, 'PNG', 0, 0, imgWidth, imgHeight)
      pdf.save(`tracebase-consent-proof-${consentId}.pdf`)

      setGeneratingPdf(false)
    } catch (err: any) {
      logger.error('Failed to generate PDF:', err)
      setGeneratingPdf(false)
    }
  }

  // Helper function to get status color
  const getStatusColor = (status: string) => {
    switch (status) {
      case ConsentStatus.ANCHORED:
        return 'bg-green-100 text-green-800'
      case ConsentStatus.PENDING_ANCHOR:
        return 'bg-yellow-100 text-yellow-800'
      case ConsentStatus.REVOKED:
        return 'bg-red-100 text-red-800'
      case ConsentStatus.EXPIRED:
        return 'bg-gray-100 text-gray-800'
      default:
        return 'bg-gray-100 text-gray-800'
    }
  }

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900">
              Verifying Consent Record
            </h2>
            <div className="mt-8 flex justify-center">
              <div className="animate-spin rounded-full h-12 w-12 border-t-2 border-b-2 border-blue-500"></div>
            </div>
          </div>
        </div>
      </div>
    )
  }

  if (error || !consent) {
    return (
      <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-3xl mx-auto">
          <div className="text-center">
            <h2 className="text-3xl font-bold text-gray-900">
              Consent Verification Failed
            </h2>
            <div className="mt-4">
              <div className="bg-red-50 p-4 rounded-md">
                <p className="text-red-700">
                  {error || 'Could not find consent record'}
                </p>
              </div>
            </div>
            <div className="mt-6">
              <Link
                to="/"
                className="inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white bg-blue-600 hover:bg-blue-700"
              >
                Return Home
              </Link>
            </div>
          </div>
        </div>
      </div>
    )
  }

  return (
    <div className="min-h-screen bg-gray-50 py-12 px-4 sm:px-6 lg:px-8">
      <Helmet>
        <title>
          Consent Verification {consentId ? `- ${consentId}` : ''} | Tracebase
        </title>
        <meta
          name="description"
          content="Verify the blockchain-anchored consent record for data collection and processing."
        />

        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta
          property="og:url"
          content={`https://tracebase.io/proof/${consentId}`}
        />
        <meta
          property="og:title"
          content={`Consent Verification Certificate - ${consentId}`}
        />
        <meta
          property="og:description"
          content="Blockchain-verified proof of consent for data collection and usage."
        />
        <meta property="og:image" content="https://tracebase.io/og-image.png" />

        {/* Twitter */}
        <meta property="twitter:card" content="summary_large_image" />
        <meta
          property="twitter:url"
          content={`https://tracebase.io/proof/${consentId}`}
        />
        <meta
          property="twitter:title"
          content={`Consent Verification Certificate - ${consentId}`}
        />
        <meta
          property="twitter:description"
          content="Blockchain-verified proof of consent for data collection and usage."
        />
        <meta
          property="twitter:image"
          content="https://tracebase.io/og-image.png"
        />

        {/* Additional metadata */}
        <meta name="robots" content="index, follow" />
        <link
          rel="canonical"
          href={`https://tracebase.io/proof/${consentId}`}
        />
      </Helmet>

      <div className="max-w-3xl mx-auto">
        <div
          className="bg-white shadow rounded-lg overflow-hidden"
          ref={certificateRef}
        >
          <div className="px-4 py-5 sm:p-6 border-b border-gray-200">
            <div className="flex items-center justify-between">
              <div className="flex items-center">
                <div className="mr-4">
                  <img
                    src="/logo.png"
                    alt="Tracebase Logo"
                    className="h-10 w-auto"
                    onError={e => {
                      const target = e.target as HTMLImageElement
                      target.src = 'https://via.placeholder.com/40x40?text=TB'
                    }}
                  />
                </div>
                <div>
                  <h2 className="text-2xl font-bold text-gray-900">
                    Consent Record Verification
                  </h2>
                  <p className="text-sm text-gray-500">Verified by Tracebase</p>
                </div>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-sm font-medium ${getStatusColor(consent.status)}`}
              >
                {consent.status.replace('_', ' ')}
              </span>
            </div>
            <p className="mt-1 text-sm text-gray-500">
              This certificate verifies the authenticity of a consent record on
              the blockchain.
            </p>
          </div>

          {verificationResult && (
            <div
              className={`px-4 py-4 sm:px-6 ${verificationResult.verified ? 'bg-green-50' : 'bg-red-50'}`}
            >
              <div className="flex">
                <div className="flex-shrink-0">
                  {verificationResult.verified ? (
                    <svg
                      className="h-5 w-5 text-green-400"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zm3.707-9.293a1 1 0 00-1.414-1.414L9 10.586 7.707 9.293a1 1 0 00-1.414 1.414l2 2a1 1 0 001.414 0l4-4z"
                        clipRule="evenodd"
                      />
                    </svg>
                  ) : (
                    <svg
                      className="h-5 w-5 text-red-400"
                      xmlns="http://www.w3.org/2000/svg"
                      viewBox="0 0 20 20"
                      fill="currentColor"
                    >
                      <path
                        fillRule="evenodd"
                        d="M10 18a8 8 0 100-16 8 8 0 000 16zM8.707 7.293a1 1 0 00-1.414 1.414L8.586 10l-1.293 1.293a1 1 0 101.414 1.414L10 11.414l1.293 1.293a1 1 0 001.414-1.414L11.414 10l1.293-1.293a1 1 0 00-1.414-1.414L10 8.586 8.707 7.293z"
                        clipRule="evenodd"
                      />
                    </svg>
                  )}
                </div>
                <div className="ml-3">
                  <p
                    className={`text-sm font-medium ${verificationResult.verified ? 'text-green-800' : 'text-red-800'}`}
                  >
                    {verificationResult.message}
                  </p>
                </div>
              </div>
            </div>
          )}

          <div className="px-4 py-5 sm:p-6">
            <dl className="grid grid-cols-1 gap-x-4 gap-y-6 sm:grid-cols-2">
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500">
                  Consent ID
                </dt>
                <dd className="mt-1 text-sm text-gray-900 font-mono">
                  {consent.consent_id}
                </dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500">
                  User ID (Hashed)
                </dt>
                <dd className="mt-1 text-sm text-gray-900 font-mono text-xs break-all">
                  {consent.user_id_hash}
                </dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500">
                  Created Date
                </dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {new Date(consent.created_at).toLocaleString()}
                </dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500">Status</dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {consent.status.replace('_', ' ')}
                </dd>
              </div>
              <div className="sm:col-span-1">
                <dt className="text-sm font-medium text-gray-500">
                  Blockchain Anchored
                </dt>
                <dd className="mt-1 text-sm text-gray-900">
                  {consent.anchored_at
                    ? new Date(consent.anchored_at).toLocaleString()
                    : 'Not anchored yet'}
                </dd>
              </div>

              <div className="sm:col-span-2">
                <dt className="text-sm font-medium text-gray-500">
                  Proof Hash
                </dt>
                <dd className="mt-1 text-sm text-gray-900 font-mono break-all">
                  {consent.proof_hash}
                </dd>
              </div>

              {consent.blockchain_tx_id && (
                <div className="sm:col-span-2">
                  <dt className="text-sm font-medium text-gray-500">
                    Blockchain Transaction ID
                  </dt>
                  <dd className="mt-1 text-sm text-gray-900">
                    <a
                      href={`https://explorer.midnight.network/tx/${consent.blockchain_tx_id}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-blue-600 hover:underline font-mono break-all"
                    >
                      {consent.blockchain_tx_id}
                    </a>
                  </dd>
                </div>
              )}

              <div className="sm:col-span-2">
                <dt className="text-sm font-medium text-gray-500">Purposes</dt>
                <dd className="mt-1">
                  <ul className="flex flex-wrap gap-2">
                    {consent.purposes.map((purpose: string) => (
                      <li
                        key={purpose}
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-blue-100 text-blue-800"
                      >
                        {purpose.replace('_', ' ')}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>

              <div className="sm:col-span-2">
                <dt className="text-sm font-medium text-gray-500">
                  Data Types
                </dt>
                <dd className="mt-1">
                  <ul className="flex flex-wrap gap-2">
                    {consent.data_types.map((dataType: string) => (
                      <li
                        key={dataType}
                        className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-green-100 text-green-800"
                      >
                        {dataType.replace('_', ' ')}
                      </li>
                    ))}
                  </ul>
                </dd>
              </div>

              {consent.revoked && (
                <div className="sm:col-span-2 bg-red-50 p-4 rounded-md">
                  <dt className="text-sm font-medium text-red-800">
                    Revocation Information
                  </dt>
                  <dd className="mt-1 text-sm text-red-700">
                    <p>
                      Revoked on:{' '}
                      {new Date(consent.revoked_at).toLocaleString()}
                    </p>
                    <p>
                      Reason:{' '}
                      {consent.revocation_reason || 'No reason provided'}
                    </p>
                  </dd>
                </div>
              )}
            </dl>
          </div>
        </div>

        {/* Merkle Proof Visualization */}
        {consent.merkle_path && consent.merkle_path.length > 0 && (
          <div className="bg-white shadow overflow-hidden sm:rounded-lg">
            <div className="px-4 py-5 sm:p-6">
              <div className="flex items-center justify-between">
                <h3 className="text-lg leading-6 font-medium text-gray-900">
                  Merkle Proof Path
                </h3>
                <button
                  onClick={() => setMerkleProofExpanded(!merkleProofExpanded)}
                  className="text-sm text-indigo-600 hover:text-indigo-900 flex items-center gap-1"
                >
                  {merkleProofExpanded ? (
                    <>
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M5 15l7-7 7 7"
                        />
                      </svg>
                      Hide Details
                    </>
                  ) : (
                    <>
                      <svg
                        className="h-5 w-5"
                        fill="none"
                        viewBox="0 0 24 24"
                        stroke="currentColor"
                      >
                        <path
                          strokeLinecap="round"
                          strokeLinejoin="round"
                          strokeWidth={2}
                          d="M19 9l-7 7-7-7"
                        />
                      </svg>
                      Show Details
                    </>
                  )}
                </button>
              </div>

              {merkleProofExpanded && (
                <div className="mt-4 space-y-3">
                  <p className="text-sm text-gray-600">
                    This consent record is part of a batch verification using a
                    Merkle tree structure. The proof path below shows the
                    cryptographic hashes needed to verify this consent's
                    inclusion in the blockchain-anchored batch.
                  </p>

                  <div className="bg-gray-50 rounded-lg p-4 border border-gray-200">
                    <div className="flex flex-col space-y-2">
                      {/* Root Node */}
                      <div className="flex items-center gap-2">
                        <span className="text-xs font-semibold text-gray-500 w-16">
                          ROOT
                        </span>
                        <div className="flex-1 bg-green-100 border border-green-300 rounded px-3 py-2">
                          <p className="text-xs font-mono text-green-900 break-all">
                            {consent.proof_hash}
                          </p>
                        </div>
                      </div>

                      {/* Merkle Path Nodes */}
                      {consent.merkle_path.map(
                        (hash: string, index: number) => (
                          <div
                            key={index}
                            className="flex items-center gap-2 pl-8"
                          >
                            <div className="flex flex-col items-center">
                              <div className="w-px h-4 bg-gray-300"></div>
                              <div className="w-2 h-2 rounded-full bg-gray-400"></div>
                              {index < consent.merkle_path!.length - 1 && (
                                <div className="w-px h-4 bg-gray-300"></div>
                              )}
                            </div>
                            <span className="text-xs font-semibold text-gray-500 w-16">
                              LEVEL {index + 1}
                            </span>
                            <div className="flex-1 bg-blue-50 border border-blue-200 rounded px-3 py-2">
                              <p className="text-xs font-mono text-blue-900 break-all">
                                {hash}
                              </p>
                            </div>
                          </div>
                        )
                      )}

                      {/* Leaf Node */}
                      <div className="flex items-center gap-2 pl-16">
                        <div className="flex flex-col items-center">
                          <div className="w-px h-4 bg-gray-300"></div>
                          <div className="w-2 h-2 rounded-full bg-indigo-500"></div>
                        </div>
                        <span className="text-xs font-semibold text-gray-500 w-16">
                          LEAF
                        </span>
                        <div className="flex-1 bg-indigo-50 border border-indigo-300 rounded px-3 py-2">
                          <p className="text-xs font-mono text-indigo-900 break-all">
                            {consent.consent_id}
                          </p>
                        </div>
                      </div>
                    </div>
                  </div>

                  <div className="text-xs text-gray-500 mt-2">
                    <p>
                      <strong>Merkle Proof Depth:</strong>{' '}
                      {consent.merkle_path.length} levels
                    </p>
                    <p className="mt-1">
                      Each hash in the path is combined with the consent ID to
                      reconstruct the root hash, proving this consent is part of
                      the verified batch.
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>
        )}

        {/* Consent Details */}
        <div className="bg-white shadow overflow-hidden sm:rounded-lg">
          {/* QR Code Section */}
          <div className="px-4 py-5 sm:p-6 border-t border-gray-200">
            <h3 className="text-lg font-medium text-gray-900">
              Proof Certificate
            </h3>
            <div className="mt-4 grid grid-cols-1 gap-4 sm:grid-cols-2">
              <div>
                <p className="text-sm text-gray-500 mb-4">
                  Scan this QR code to verify this consent record anytime.
                </p>
                <div className="bg-white p-4 rounded-md border border-gray-300 inline-block">
                  <QRCodeSVG
                    value={`https://tracebase.io/proof/${consentId}`}
                    size={180}
                    level="H"
                    includeMargin={true}
                    imageSettings={{
                      src: '/logo.png',
                      excavate: true,
                      height: 30,
                      width: 30,
                    }}
                  />
                </div>
              </div>
              <div>
                <p className="text-sm text-gray-500 mb-4">
                  This proof is digitally anchored on the Midnight blockchain
                  for immutability and verifiability.
                </p>
                <p className="text-sm text-gray-700 mb-4">
                  <strong>Important:</strong> This certificate serves as legal
                  proof of consent for data usage under CCPA and other privacy
                  regulations.
                </p>
                <div className="flex flex-col space-y-3">
                  <button
                    onClick={generatePdf}
                    disabled={generatingPdf}
                    className={`inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white ${
                      generatingPdf
                        ? 'bg-gray-400'
                        : 'bg-green-600 hover:bg-green-700'
                    }`}
                  >
                    {generatingPdf ? (
                      <>
                        <svg
                          className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                        >
                          <circle
                            className="opacity-25"
                            cx="12"
                            cy="12"
                            r="10"
                            stroke="currentColor"
                            strokeWidth="4"
                          ></circle>
                          <path
                            className="opacity-75"
                            fill="currentColor"
                            d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                          ></path>
                        </svg>
                        Generating PDF...
                      </>
                    ) : (
                      <>
                        <svg
                          className="-ml-1 mr-2 h-5 w-5"
                          xmlns="http://www.w3.org/2000/svg"
                          fill="none"
                          viewBox="0 0 24 24"
                          stroke="currentColor"
                        >
                          <path
                            strokeLinecap="round"
                            strokeLinejoin="round"
                            strokeWidth={2}
                            d="M12 10v6m0 0l-3-3m3 3l3-3m2 8H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z"
                          />
                        </svg>
                        Download Proof Certificate (PDF)
                      </>
                    )}
                  </button>
                </div>
              </div>
            </div>
          </div>

          <div className="px-4 py-4 sm:px-6 bg-gray-50 flex justify-center">
            <button
              type="button"
              onClick={handleVerify}
              disabled={verifying}
              className={`inline-flex items-center px-4 py-2 border border-transparent text-base font-medium rounded-md shadow-sm text-white ${
                verifying ? 'bg-gray-400' : 'bg-blue-600 hover:bg-blue-700'
              }`}
            >
              {verifying ? (
                <>
                  <svg
                    className="animate-spin -ml-1 mr-3 h-5 w-5 text-white"
                    xmlns="http://www.w3.org/2000/svg"
                    fill="none"
                    viewBox="0 0 24 24"
                  >
                    <circle
                      className="opacity-25"
                      cx="12"
                      cy="12"
                      r="10"
                      stroke="currentColor"
                      strokeWidth="4"
                    ></circle>
                    <path
                      className="opacity-75"
                      fill="currentColor"
                      d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4zm2 5.291A7.962 7.962 0 014 12H0c0 3.042 1.135 5.824 3 7.938l3-2.647z"
                    ></path>
                  </svg>
                  Verifying on Blockchain...
                </>
              ) : (
                'Verify on Blockchain'
              )}
            </button>
          </div>
        </div>
      </div>
    </div>
  )
}

export default ProofPage
