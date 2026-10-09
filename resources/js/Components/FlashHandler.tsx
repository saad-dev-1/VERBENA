import { usePage } from '@inertiajs/react';
import { useEffect, useRef } from 'react';
import { useToast } from '@/contexts/ToastContext';

export default function FlashHandler() {
    const { flash, errors } = usePage().props as any;
    const { showToast } = useToast();
    const lastFlashRef = useRef<string>('');

    useEffect(() => {
        if (!flash) return;

        // Success message
        if (flash.success && flash.success !== lastFlashRef.current) {
            showToast(flash.success, 'success');
            lastFlashRef.current = flash.success;
        }

        // Error message
        if (flash.error && flash.error !== lastFlashRef.current) {
            showToast(flash.error, 'error');
            lastFlashRef.current = flash.error;
        }
    }, [flash, showToast]);

    // Handle validation errors that aren't field-specific
    useEffect(() => {
        if (errors && errors.error) {
            showToast(errors.error, 'error');
        }
    }, [errors, showToast]);

    return null;
}