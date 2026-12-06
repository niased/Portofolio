import React from 'react';
import GuestLayout from '@/Layouts/GuestLayout';
import { Head, Link, useForm } from '@inertiajs/react';
import CustomCard from '@/components/gabungan/dasar/CustomCard';
import Typography from '@/components/gabungan/dasar/Typography';
import Button from '@/components/gabungan/dasar/Button';

export default function VerifyEmail({ status }) {
    const { post, processing } = useForm({});

    const submit = (e) => {
        e.preventDefault();

        post(route('verification.send'));
    };

    return (
        <GuestLayout>
            <Head title="Email Verification" />

            <CustomCard
                variant="auto"
                color="auto"
                radius={16}
                padding="p-6"
                className="w-full max-w-md mx-auto"
            >
                <div className="space-y-1.5 mb-4">
                    <Typography variant="h4" as="h2" className="text-xl font-semibold">
                        Verifikasi Email
                    </Typography>
                    <Typography variant="muted" as="p" className="text-sm leading-relaxed">
                        Terima kasih telah mendaftar! Silakan verifikasi alamat email Anda melalui tautan yang baru saja kami kirimkan.
                    </Typography>
                </div>

                {status === 'verification-link-sent' && (
                    <div className="mb-4 text-sm font-medium text-emerald-600">
                        Tautan verifikasi baru telah dikirimkan ke alamat email yang Anda berikan saat pendaftaran.
                    </div>
                )}

                <form onSubmit={submit}>
                    <div className="flex items-center justify-between pt-2">
                        <Button
                            type="submit"
                            variant="filled"
                            color="auto"
                            loading={processing}
                            disabled={processing}
                        >
                            Kirim Ulang Email Verifikasi
                        </Button>

                        <Link
                            href={route('logout')}
                            method="post"
                            as="button"
                            className="text-sm text-muted-foreground underline hover:text-foreground"
                        >
                            Log Out
                        </Link>
                    </div>
                </form>
            </CustomCard>
        </GuestLayout>
    );
}
