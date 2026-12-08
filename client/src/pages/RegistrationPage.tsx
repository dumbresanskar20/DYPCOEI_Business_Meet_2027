import { useEffect, useState } from 'react';
import { useForm, Controller } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import axios from 'axios';
import {
  AlertCircle,
  Building2,
  Calendar,
  Clock,
  Loader2,
  MapPin,
  ShieldCheck,
  User,
} from 'lucide-react';
import { PublicLayout } from '../layouts/PublicLayout';
import { SearchableSelect } from '../components/common/SearchableSelect';
import { PrivacyPolicyModal } from '../components/common/PrivacyPolicyModal';
import { RegistrationConfirmation } from '../components/registration/RegistrationConfirmation';
import { useEventInfo } from '../hooks/useEventInfo';
import { BUSINESS_CATEGORIES, INDIAN_STATES_AND_UTS } from '../utils/constants';
import {
  registrationFormSchema,
  type RegistrationFormValues,
} from '../schemas/registrationSchema';
import {
  submitPublicRegistration,
  type RegistrationConfirmationData,
} from '../services/api';

export function RegistrationPage() {
  const { eventInfo, loading: eventLoading } = useEventInfo();
  const [privacyOpen, setPrivacyOpen] = useState(false);
  const [serverError, setServerError] = useState('');
  const [confirmationResult, setConfirmationResult] = useState<{
    confirmation: RegistrationConfirmationData;
    emailSent: boolean;
  } | null>(null);

  const {
    register,
    control,
    handleSubmit,
    watch,
    setValue,
    setError,
    formState: { errors, isSubmitting },
  } = useForm<RegistrationFormValues>({
    resolver: zodResolver(registrationFormSchema),
    defaultValues: {
      fullName: '',
      mobileNumber: '+91 ',
      whatsappSameAsMobile: false,
      whatsappNumber: '+91 ',
      email: '',
      city: '',
      state: '',
      businessName: '',
      designation: '',
      businessCategory: '',
      customBusinessCategory: '',
      companyWebsite: '',
      businessAddress: '',
      privacyConsent: false,
      futureCommunicationConsent: false,
    },
  });

  const mobileValue = watch('mobileNumber');
  const whatsappSame = watch('whatsappSameAsMobile');
  const selectedCategory = watch('businessCategory');

  useEffect(() => {
    if (whatsappSame) {
      setValue('whatsappNumber', mobileValue, { shouldValidate: true });
    }
  }, [whatsappSame, mobileValue, setValue]);

  const onSubmit = async (values: RegistrationFormValues) => {
    setServerError('');

    try {
      const response = await submitPublicRegistration({
        fullName: values.fullName,
        mobileNumber: values.mobileNumber,
        whatsappNumber: values.whatsappNumber,
        email: values.email,
        city: values.city,
        state: values.state,
        businessName: values.businessName,
        designation: values.designation,
        businessCategory: values.businessCategory,
        customBusinessCategory:
          values.businessCategory === 'Other' ? values.customBusinessCategory : '',
        companyWebsite: values.companyWebsite || '',
        businessAddress: values.businessAddress,
        privacyConsent: values.privacyConsent,
        futureCommunicationConsent: values.futureCommunicationConsent,
      });

      setConfirmationResult({
        confirmation: response.confirmation,
        emailSent: response.emailNotification?.sent ?? false,
      });
      window.scrollTo({ top: 0, behavior: 'auto' });
    } catch (error) {
      if (axios.isAxiosError(error)) {
        const data = error.response?.data as
          | { message?: string; fieldErrors?: Record<string, string> }
          | undefined;

        if (data?.fieldErrors) {
          for (const [field, msg] of Object.entries(data.fieldErrors)) {
            setError(field as keyof RegistrationFormValues, {
              type: 'server',
              message: msg,
            });
          }
        }
        setServerError(
          data?.message || 'Unable to submit registration right now. Please try again.'
        );
      } else {
        setServerError('An unexpected error occurred while submitting your registration.');
      }
    }
  };

  if (confirmationResult) {
    return (
      <PublicLayout eventInfo={eventInfo}>
        <RegistrationConfirmation
          confirmation={confirmationResult.confirmation}
          emailSent={confirmationResult.emailSent}
        />
      </PublicLayout>
    );
  }

  return (
    <PublicLayout eventInfo={eventInfo}>
      <section className="bg-gradient-to-b from-navy-dark via-navy-primary to-navy-royal px-4 py-10 text-center text-white sm:px-6 sm:py-12">
        <div className="mx-auto max-w-4xl">
          <p className="text-xs font-semibold tracking-[0.2em] text-gold-light uppercase">
            {eventInfo.eventName}
          </p>
          <h2 className="mt-2 font-display text-2xl font-bold text-white sm:text-4xl">
            Business Owner Registration Form
          </h2>

          <div className="mt-5 flex flex-wrap items-center justify-center gap-x-6 gap-y-2 text-xs text-white/90 sm:text-sm">
            <span className="inline-flex items-center gap-1.5">
              <Calendar className="h-4 w-4 text-gold-light" aria-hidden="true" />
              {eventInfo.displayDate}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <Clock className="h-4 w-4 text-gold-light" aria-hidden="true" />
              {eventInfo.displayTime}
            </span>
            <span className="inline-flex items-center gap-1.5">
              <MapPin className="h-4 w-4 text-gold-light" aria-hidden="true" />
              {eventInfo.venue}
            </span>
          </div>

          <p className="mx-auto mt-4 max-w-2xl text-xs leading-relaxed text-gold-light/95 sm:text-sm">
            Complete the form below to reserve your seat and join fellow business owners,
            entrepreneurs, and industry leaders at DYPCOEI Incubation Centre.
          </p>
        </div>
      </section>

      <section className="mx-auto max-w-4xl px-4 py-10 sm:px-6">
        {!eventLoading && !eventInfo.isRegistrationOpen && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-lg border-2 border-amber-500 bg-amber-50 p-4 text-amber-950 shadow-sm"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-amber-600" aria-hidden="true" />
            <div>
              <h3 className="text-sm font-bold">Registration Currently Closed</h3>
              <p className="mt-1 text-sm">{eventInfo.closedReason}</p>
            </div>
          </div>
        )}

        {serverError && (
          <div
            role="alert"
            className="mb-6 flex items-start gap-3 rounded-lg border border-red-300 bg-red-50 p-4 text-sm text-red-800"
          >
            <AlertCircle className="mt-0.5 h-5 w-5 shrink-0 text-red-600" aria-hidden="true" />
            <span>{serverError}</span>
          </div>
        )}

        <form
          onSubmit={handleSubmit(onSubmit)}
          noValidate
          className="rounded-xl border-2 border-gold-royal/50 bg-white p-6 shadow-lg sm:p-8"
        >
          {/* PERSONAL INFORMATION (Fields 1-6) */}
          <div className="border-b border-slate-200 pb-6">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-navy-primary text-gold-light">
                <User className="h-4 w-4" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-bold text-navy-primary">
                Personal Information
              </h3>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
              {/* 1. Full Name */}
              <div>
                <label htmlFor="fullName" className="mb-1.5 block text-sm font-medium text-navy-dark">
                  Full Name <span className="text-red-600">*</span>
                </label>
                <input
                  id="fullName"
                  type="text"
                  autoComplete="name"
                  placeholder="Enter your full name"
                  {...register('fullName')}
                  className={`w-full rounded-md border px-3.5 py-2.5 text-sm text-navy-dark transition-colors focus:outline-none ${
                    errors.fullName
                      ? 'border-red-500 focus:border-red-600'
                      : 'border-slate-300 focus:border-navy-primary'
                  }`}
                />
                {errors.fullName && (
                  <p className="mt-1 text-xs font-medium text-red-600" role="alert">
                    {errors.fullName.message}
                  </p>
                )}
              </div>

              {/* 4. Email Address */}
              <div>
                <label htmlFor="email" className="mb-1.5 block text-sm font-medium text-navy-dark">
                  Email Address <span className="text-red-600">*</span>
                </label>
                <input
                  id="email"
                  type="email"
                  autoComplete="email"
                  placeholder="you@company.com"
                  {...register('email')}
                  className={`w-full rounded-md border px-3.5 py-2.5 text-sm text-navy-dark transition-colors focus:outline-none ${
                    errors.email
                      ? 'border-red-500 focus:border-red-600'
                      : 'border-slate-300 focus:border-navy-primary'
                  }`}
                />
                {errors.email && (
                  <p className="mt-1 text-xs font-medium text-red-600" role="alert">
                    {errors.email.message}
                  </p>
                )}
              </div>

              {/* 2. Mobile Number */}
              <div>
                <label
                  htmlFor="mobileNumber"
                  className="mb-1.5 block text-sm font-medium text-navy-dark"
                >
                  Mobile Number <span className="text-red-600">*</span>
                </label>
                <input
                  id="mobileNumber"
                  type="tel"
                  autoComplete="tel"
                  placeholder="+91 98XXXXXXXX"
                  {...register('mobileNumber')}
                  className={`w-full rounded-md border px-3.5 py-2.5 text-sm text-navy-dark transition-colors focus:outline-none ${
                    errors.mobileNumber
                      ? 'border-red-500 focus:border-red-600'
                      : 'border-slate-300 focus:border-navy-primary'
                  }`}
                />
                {errors.mobileNumber && (
                  <p className="mt-1 text-xs font-medium text-red-600" role="alert">
                    {errors.mobileNumber.message}
                  </p>
                )}
              </div>

              {/* 3. WhatsApp Number + Same as Mobile checkbox */}
              <div>
                <label
                  htmlFor="whatsappNumber"
                  className="mb-1.5 block text-sm font-medium text-navy-dark"
                >
                  WhatsApp Number <span className="text-red-600">*</span>
                </label>
                <input
                  id="whatsappNumber"
                  type="tel"
                  placeholder="+91 98XXXXXXXX"
                  readOnly={whatsappSame}
                  {...register('whatsappNumber')}
                  className={`w-full rounded-md border px-3.5 py-2.5 text-sm text-navy-dark transition-colors focus:outline-none ${
                    whatsappSame ? 'bg-slate-100' : 'bg-white'
                  } ${
                    errors.whatsappNumber
                      ? 'border-red-500 focus:border-red-600'
                      : 'border-slate-300 focus:border-navy-primary'
                  }`}
                />
                <label className="mt-2 inline-flex cursor-pointer items-center gap-2 text-xs text-slate-700">
                  <input
                    type="checkbox"
                    {...register('whatsappSameAsMobile')}
                    className="h-4 w-4 rounded border-slate-300 text-navy-primary focus:ring-gold-royal"
                  />
                  <span>WhatsApp Number Same as Mobile Number</span>
                </label>
                {errors.whatsappNumber && (
                  <p className="mt-1 text-xs font-medium text-red-600" role="alert">
                    {errors.whatsappNumber.message}
                  </p>
                )}
              </div>

              {/* 5. City */}
              <div>
                <label htmlFor="city" className="mb-1.5 block text-sm font-medium text-navy-dark">
                  City <span className="text-red-600">*</span>
                </label>
                <input
                  id="city"
                  type="text"
                  autoComplete="address-level2"
                  placeholder="e.g., Pune"
                  {...register('city')}
                  className={`w-full rounded-md border px-3.5 py-2.5 text-sm text-navy-dark transition-colors focus:outline-none ${
                    errors.city
                      ? 'border-red-500 focus:border-red-600'
                      : 'border-slate-300 focus:border-navy-primary'
                  }`}
                />
                {errors.city && (
                  <p className="mt-1 text-xs font-medium text-red-600" role="alert">
                    {errors.city.message}
                  </p>
                )}
              </div>

              {/* 6. State */}
              <Controller
                name="state"
                control={control}
                render={({ field }) => (
                  <SearchableSelect
                    id="state"
                    label="State / Union Territory"
                    required
                    value={field.value}
                    options={INDIAN_STATES_AND_UTS}
                    placeholder="Select State or Union Territory"
                    error={errors.state?.message}
                    onChange={field.onChange}
                  />
                )}
              />
            </div>
          </div>

          {/* BUSINESS INFORMATION (Fields 7-11) */}
          <div className="border-b border-slate-200 py-6">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-navy-primary text-gold-light">
                <Building2 className="h-4 w-4" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-bold text-navy-primary">
                Business Information
              </h3>
            </div>

            <div className="mt-5 grid grid-cols-1 gap-5 md:grid-cols-2">
              {/* 7. Business Name */}
              <div>
                <label
                  htmlFor="businessName"
                  className="mb-1.5 block text-sm font-medium text-navy-dark"
                >
                  Business Name <span className="text-red-600">*</span>
                </label>
                <input
                  id="businessName"
                  type="text"
                  autoComplete="organization"
                  placeholder="Enter your business or company name"
                  {...register('businessName')}
                  className={`w-full rounded-md border px-3.5 py-2.5 text-sm text-navy-dark transition-colors focus:outline-none ${
                    errors.businessName
                      ? 'border-red-500 focus:border-red-600'
                      : 'border-slate-300 focus:border-navy-primary'
                  }`}
                />
                {errors.businessName && (
                  <p className="mt-1 text-xs font-medium text-red-600" role="alert">
                    {errors.businessName.message}
                  </p>
                )}
              </div>

              {/* 8. Designation */}
              <div>
                <label
                  htmlFor="designation"
                  className="mb-1.5 block text-sm font-medium text-navy-dark"
                >
                  Designation <span className="text-red-600">*</span>
                </label>
                <input
                  id="designation"
                  type="text"
                  autoComplete="organization-title"
                  placeholder="Founder, CEO, Director, Business Owner, etc."
                  {...register('designation')}
                  className={`w-full rounded-md border px-3.5 py-2.5 text-sm text-navy-dark transition-colors focus:outline-none ${
                    errors.designation
                      ? 'border-red-500 focus:border-red-600'
                      : 'border-slate-300 focus:border-navy-primary'
                  }`}
                />
                {errors.designation && (
                  <p className="mt-1 text-xs font-medium text-red-600" role="alert">
                    {errors.designation.message}
                  </p>
                )}
              </div>

              {/* 9. Business Category */}
              <div className="space-y-3">
                <Controller
                  name="businessCategory"
                  control={control}
                  render={({ field }) => (
                    <SearchableSelect
                      id="businessCategory"
                      label="Business Category"
                      required
                      value={field.value}
                      options={BUSINESS_CATEGORIES}
                      placeholder="Select Business Category"
                      error={errors.businessCategory?.message}
                      onChange={field.onChange}
                    />
                  )}
                />

                {selectedCategory === 'Other' && (
                  <div>
                    <label
                      htmlFor="customBusinessCategory"
                      className="mb-1.5 block text-sm font-medium text-navy-dark"
                    >
                      Specify Business Category <span className="text-red-600">*</span>
                    </label>
                    <input
                      id="customBusinessCategory"
                      type="text"
                      placeholder="Enter your business category"
                      {...register('customBusinessCategory')}
                      className={`w-full rounded-md border px-3.5 py-2.5 text-sm text-navy-dark transition-colors focus:outline-none ${
                        errors.customBusinessCategory
                          ? 'border-red-500 focus:border-red-600'
                          : 'border-slate-300 focus:border-navy-primary'
                      }`}
                    />
                    {errors.customBusinessCategory && (
                      <p className="mt-1 text-xs font-medium text-red-600" role="alert">
                        {errors.customBusinessCategory.message}
                      </p>
                    )}
                  </div>
                )}
              </div>

              {/* 10. Company Website (Optional) */}
              <div>
                <label
                  htmlFor="companyWebsite"
                  className="mb-1.5 block text-sm font-medium text-navy-dark"
                >
                  Company Website <span className="text-xs font-normal text-slate-500">(Optional)</span>
                </label>
                <input
                  id="companyWebsite"
                  type="url"
                  placeholder="https://www.yourcompany.com"
                  {...register('companyWebsite')}
                  className={`w-full rounded-md border px-3.5 py-2.5 text-sm text-navy-dark transition-colors focus:outline-none ${
                    errors.companyWebsite
                      ? 'border-red-500 focus:border-red-600'
                      : 'border-slate-300 focus:border-navy-primary'
                  }`}
                />
                {errors.companyWebsite && (
                  <p className="mt-1 text-xs font-medium text-red-600" role="alert">
                    {errors.companyWebsite.message}
                  </p>
                )}
              </div>

              {/* 11. Business Address (Full Width) */}
              <div className="md:col-span-2">
                <label
                  htmlFor="businessAddress"
                  className="mb-1.5 block text-sm font-medium text-navy-dark"
                >
                  Business Address <span className="text-red-600">*</span>
                </label>
                <textarea
                  id="businessAddress"
                  rows={3}
                  placeholder="Enter your complete business / office address"
                  {...register('businessAddress')}
                  className={`w-full rounded-md border px-3.5 py-2.5 text-sm text-navy-dark transition-colors focus:outline-none ${
                    errors.businessAddress
                      ? 'border-red-500 focus:border-red-600'
                      : 'border-slate-300 focus:border-navy-primary'
                  }`}
                />
                {errors.businessAddress && (
                  <p className="mt-1 text-xs font-medium text-red-600" role="alert">
                    {errors.businessAddress.message}
                  </p>
                )}
              </div>
            </div>
          </div>

          {/* PRIVACY & COMMUNICATION CONSENT */}
          <div className="py-6">
            <div className="flex items-center gap-2.5">
              <div className="flex h-8 w-8 items-center justify-center rounded-full bg-navy-primary text-gold-light">
                <ShieldCheck className="h-4 w-4" aria-hidden="true" />
              </div>
              <h3 className="font-display text-lg font-bold text-navy-primary">
                Privacy &amp; Communication Consent
              </h3>
            </div>

            <div className="mt-4 space-y-4 rounded-lg border border-gold-royal/35 bg-ivory/60 p-4 sm:p-5">
              <div>
                <label className="flex cursor-pointer items-start gap-3 text-sm text-navy-dark">
                  <input
                    id="privacyConsent"
                    type="checkbox"
                    {...register('privacyConsent')}
                    className="mt-1 h-4 w-4 shrink-0 rounded border-slate-400 text-navy-primary focus:ring-gold-royal"
                  />
                  <span>
                    I agree to the{' '}
                    <button
                      type="button"
                      onClick={() => setPrivacyOpen(true)}
                      className="font-semibold text-navy-royal underline decoration-gold-royal underline-offset-2 hover:text-navy-primary"
                    >
                      privacy policy
                    </button>{' '}
                    and consent to the collection and processing of my information for Business
                    Meetup registration and event management.{' '}
                    <span className="text-red-600">*</span>
                  </span>
                </label>
                {errors.privacyConsent && (
                  <p className="mt-1.5 pl-7 text-xs font-medium text-red-600" role="alert">
                    {errors.privacyConsent.message}
                  </p>
                )}
              </div>

              <div className="border-t border-gold-royal/25 pt-4">
                <label className="flex cursor-pointer items-start gap-3 text-sm text-navy-dark">
                  <input
                    id="futureCommunicationConsent"
                    type="checkbox"
                    {...register('futureCommunicationConsent')}
                    className="mt-1 h-4 w-4 shrink-0 rounded border-slate-400 text-navy-primary focus:ring-gold-royal"
                  />
                  <span>
                    I agree to receive future business networking opportunities, incubation centre
                    updates and event communications through email, phone or WhatsApp.{' '}
                    <span className="text-xs text-slate-500">(Optional)</span>
                  </span>
                </label>
                <p className="mt-2 pl-7 text-xs leading-relaxed text-slate-600">
                  Registration is not conditional on future promotional communications. You can
                  withdraw future communication consent at any time by contacting the DYPCOEI
                  Incubation Centre organizers or requesting a consent update during or after the
                  event.
                </p>
              </div>
            </div>
          </div>

          {/* SUBMIT BUTTON */}
          <div className="flex flex-col items-center gap-3 pt-2">
            <button
              type="submit"
              disabled={isSubmitting || !eventInfo.isRegistrationOpen}
              className="inline-flex w-full items-center justify-center gap-2 rounded-md border-2 border-gold-royal bg-navy-primary px-8 py-3.5 text-sm font-bold tracking-wider text-gold-light uppercase shadow-md transition-all hover:bg-navy-royal disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:min-w-[280px]"
            >
              {isSubmitting ? (
                <>
                  <Loader2 className="h-4 w-4 animate-spin" aria-hidden="true" />
                  Submitting Registration...
                </>
              ) : (
                'CONFIRM REGISTRATION'
              )}
            </button>
          </div>
        </form>
      </section>

      <PrivacyPolicyModal
        isOpen={privacyOpen}
        onClose={() => setPrivacyOpen(false)}
        organizerEmail={eventInfo.organizerEmail}
      />
    </PublicLayout>
  );
}
