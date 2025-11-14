'use client';

import React, { useEffect, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';
import { Loader2, CheckCircle, XCircle } from 'lucide-react';

const InvitationAccept = () => {
    const router = useRouter();
    const searchParams = useSearchParams();
    const token = searchParams.get('token');
    
    const [loading, setLoading] = useState(true);
    const [error, setError] = useState(null);
    const [success, setSuccess] = useState(false);
    const [invitationData, setInvitationData] = useState(null);
    const [accepting, setAccepting] = useState(false);

    // Fetch invitation details
    useEffect(() => {
        const fetchInvitation = async () => {
            if (!token) {
                setError('No invitation token provided');
                setLoading(false);
                return;
            }

            try {
                const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/invitation/${token}`);
                const data = await response.json();

                if (data.success) {
                    setInvitationData(data.data.invitation);
                } else {
                    setError(data.message || 'Invalid invitation');
                }
            } catch (err) {
                setError('Failed to fetch invitation details');
                console.error(err);
            } finally {
                setLoading(false);
            }
        };

        fetchInvitation();
    }, [token]);

    // Accept invitation
    const handleAccept = async () => {
        setAccepting(true);
        try {
            const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL}/invitation/accept`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                    Authorization: `Bearer ${localStorage.getItem('token')}`,
                },
                body: JSON.stringify({ token }),
            });

            const data = await response.json();

            if (data.success) {
                setSuccess(true);
                setTimeout(() => {
                    router.push(data.data.redirectTo || '/dashboard');
                }, 2000);
            } else {
                setError(data.message || 'Failed to accept invitation');
            }
        } catch (err) {
            setError('Error accepting invitation');
            console.error(err);
        } finally {
            setAccepting(false);
        }
    };

    // Loading state
    if (loading) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 px-4">
                <div className="text-center">
                    <Loader2 className="w-12 h-12 animate-spin text-blue-600 dark:text-blue-400 mx-auto mb-4" />
                    <p className="text-gray-600 dark:text-gray-300 text-sm font-medium">Loading invitation...</p>
                </div>
            </div>
        );
    }

    // Error state
    if (error) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 px-4">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 max-w-md w-full text-center">
                    <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">Invitation Error</h1>
                    <p className="text-gray-600 dark:text-gray-400 mb-6">{error}</p>
                    <button
                        onClick={() => router.push('/')}
                        className="px-6 py-2 bg-blue-600 dark:bg-blue-500 text-white rounded-lg font-medium hover:bg-blue-700 dark:hover:bg-blue-600 transition-all duration-200"
                    >
                        Go Home
                    </button>
                </div>
            </div>
        );
    }

    // Success state
    if (success) {
        return (
            <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 px-4">
                <div className="bg-white dark:bg-gray-800 rounded-lg shadow-lg p-8 max-w-md w-full text-center">
                    <CheckCircle className="w-16 h-16 text-green-500 mx-auto mb-4" />
                    <h1 className="text-2xl font-bold text-gray-900 dark:text-gray-100 mb-2">Invitation Accepted!</h1>
                    <p className="text-gray-600 dark:text-gray-400 mb-2">Redirecting you to your dashboard...</p>
                    <Loader2 className="w-5 h-5 animate-spin text-blue-600 dark:text-blue-400 mx-auto mt-4" />
                </div>
            </div>
        );
    }

    // Main invitation page
    return (
        <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-blue-50 to-indigo-100 dark:from-gray-900 dark:to-gray-800 px-4">
            <div className="bg-white dark:bg-gray-800 rounded-lg shadow-2xl p-8 max-w-md w-full">
                {/* Header */}
                <div className="text-center mb-6">
                    <h1 className="text-3xl font-bold text-gray-900 dark:text-gray-100 mb-2">You're Invited!</h1>
                    <p className="text-gray-600 dark:text-gray-400">Join the Judo application</p>
                </div>

                {/* Invitation Details */}
                {invitationData && (
                    <div className="space-y-4 mb-6">
                        {/* Invited By */}
                        <div className="bg-blue-50 dark:bg-blue-900/20 rounded-lg p-4">
                            <p className="text-xs text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-1">Invited by</p>
                            <div className="flex items-center gap-3">
                                {invitationData.invitedBy?.avatar && (
                                    <img
                                        src={invitationData.invitedBy.avatar}
                                        alt={invitationData.invitedBy.name}
                                        className="w-10 h-10 rounded-full object-cover"
                                    />
                                )}
                                <div>
                                    <p className="text-sm font-semibold text-gray-900 dark:text-gray-100">
                                        {invitationData.invitedBy?.name}
                                    </p>
                                    <p className="text-xs text-gray-500 dark:text-gray-400">
                                        {invitationData.invitedBy?.email}
                                    </p>
                                </div>
                            </div>
                        </div>

                        {/* Invited Email */}
                        <div className="bg-gray-50 dark:bg-gray-700/50 rounded-lg p-4">
                            <p className="text-xs text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-1">Email</p>
                            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">{invitationData.invitedEmail}</p>
                        </div>

                        {/* Message */}
                        {invitationData.message && (
                            <div className="bg-indigo-50 dark:bg-indigo-900/20 rounded-lg p-4">
                                <p className="text-xs text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-1">Message</p>
                                <p className="text-sm text-gray-700 dark:text-gray-300">{invitationData.message}</p>
                            </div>
                        )}

                        {/* Expiry */}
                        <div className="bg-yellow-50 dark:bg-yellow-900/20 rounded-lg p-4">
                            <p className="text-xs text-gray-600 dark:text-gray-400 uppercase tracking-wider mb-1">Expires</p>
                            <p className="text-sm font-medium text-gray-900 dark:text-gray-100">
                                {new Date(invitationData.expiresAt).toLocaleDateString('en-US', {
                                    year: 'numeric',
                                    month: 'short',
                                    day: 'numeric',
                                    hour: '2-digit',
                                    minute: '2-digit',
                                })}
                            </p>
                        </div>
                    </div>
                )}

                {/* Status Info */}
                {invitationData?.status === 'accepted' && (
                    <div className="bg-green-50 dark:bg-green-900/20 rounded-lg p-4 mb-6">
                        <p className="text-sm text-green-700 dark:text-green-300 font-medium">✓ Invitation already accepted</p>
                    </div>
                )}

                {invitationData?.status === 'expired' && (
                    <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4 mb-6">
                        <p className="text-sm text-red-700 dark:text-red-300 font-medium">✕ Invitation has expired</p>
                    </div>
                )}

                {invitationData?.status === 'cancelled' && (
                    <div className="bg-red-50 dark:bg-red-900/20 rounded-lg p-4 mb-6">
                        <p className="text-sm text-red-700 dark:text-red-300 font-medium">✕ Invitation has been cancelled</p>
                    </div>
                )}

                {/* Action Buttons */}
                <div className="flex gap-3">
                    {invitationData?.status === 'pending' ? (
                        <>
                            <button
                                onClick={() => router.back()}
                                className="flex-1 px-4 py-2.5 text-sm font-medium text-gray-700 dark:text-gray-300 bg-gray-100 dark:bg-gray-700 rounded-lg hover:bg-gray-200 dark:hover:bg-gray-600 transition-all duration-200"
                            >
                                Decline
                            </button>
                            <button
                                onClick={handleAccept}
                                disabled={accepting}
                                className="flex-1 px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 dark:bg-blue-500 rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-all duration-200 disabled:opacity-50 disabled:cursor-not-allowed flex items-center justify-center gap-2"
                            >
                                {accepting && <Loader2 className="w-4 h-4 animate-spin" />}
                                {accepting ? 'Accepting...' : 'Accept Invitation'}
                            </button>
                        </>
                    ) : (
                        <button
                            onClick={() => router.push('/')}
                            className="w-full px-4 py-2.5 text-sm font-semibold text-white bg-blue-600 dark:bg-blue-500 rounded-lg hover:bg-blue-700 dark:hover:bg-blue-600 transition-all duration-200"
                        >
                            Go Home
                        </button>
                    )}
                </div>
            </div>
        </div>
    );
};

export default InvitationAccept;