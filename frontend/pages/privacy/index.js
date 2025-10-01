"use client"

import React from "react"
import Link from "next/link"
import { ArrowLeft } from "lucide-react"

export default function PrivacyPage() {
  return (
    <div className="min-h-screen bg-gradient-to-b from-[#12121a] to-[#0c0c14]">
      <div className="max-w-4xl mx-auto p-6">
        {/* Header */}
        <div className="flex items-center mb-8">
          <Link 
            href="/signup" 
            className="flex items-center gap-2 text-white/70 hover:text-white transition-colors mr-4"
          >
            <ArrowLeft size={20} />
            <span className="text-sm">Back</span>
          </Link>
          <h1 className="text-3xl font-bold text-white">Privacy Policy</h1>
        </div>

        {/* Content */}
        <div className="bg-black/20 border border-white/10 rounded-lg p-8 text-white/80 leading-relaxed">
          <div className="space-y-6">
            <section>
              <h2 className="text-xl font-semibold text-white mb-4">1. Information We Collect</h2>
              <p className="text-sm mb-3">
                We collect information you provide directly to us, such as when you create an account, use our services, or contact us. 
                This may include:
              </p>
              <ul className="text-sm list-disc list-inside space-y-1 ml-4">
                <li>Personal information (name, email address, age, gender)</li>
                <li>Profile information and preferences</li>
                <li>Photos and images you upload</li>
                <li>Usage data and analytics</li>
                <li>Communication preferences</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-white mb-4">2. How We Use Your Information</h2>
              <p className="text-sm mb-3">
                We use the information we collect to:
              </p>
              <ul className="text-sm list-disc list-inside space-y-1 ml-4">
                <li>Provide, maintain, and improve our services</li>
                <li>Process your virtual try-on requests</li>
                <li>Send you technical notices and support messages</li>
                <li>Respond to your comments and questions</li>
                <li>Develop new products and services</li>
                <li>Protect against fraud and abuse</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-white mb-4">3. Information Sharing</h2>
              <p className="text-sm">
                We do not sell, trade, or otherwise transfer your personal information to third parties without your consent, 
                except as described in this policy. We may share your information with:
              </p>
              <ul className="text-sm list-disc list-inside space-y-1 ml-4 mt-3">
                <li>Service providers who assist in our operations</li>
                <li>Legal authorities when required by law</li>
                <li>Business partners with your explicit consent</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-white mb-4">4. Data Security</h2>
              <p className="text-sm">
                We implement appropriate security measures to protect your personal information against unauthorized access, 
                alteration, disclosure, or destruction. However, no method of transmission over the internet is 100% secure, 
                and we cannot guarantee absolute security.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-white mb-4">5. Data Retention</h2>
              <p className="text-sm">
                We retain your personal information for as long as necessary to provide our services and fulfill the purposes 
                outlined in this policy. You may request deletion of your account and associated data at any time.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-white mb-4">6. Your Rights</h2>
              <p className="text-sm mb-3">
                You have the right to:
              </p>
              <ul className="text-sm list-disc list-inside space-y-1 ml-4">
                <li>Access and update your personal information</li>
                <li>Request deletion of your data</li>
                <li>Opt-out of marketing communications</li>
                <li>Request data portability</li>
                <li>Lodge a complaint with supervisory authorities</li>
              </ul>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-white mb-4">7. Cookies and Tracking</h2>
              <p className="text-sm">
                We use cookies and similar tracking technologies to enhance your experience, analyze usage patterns, 
                and provide personalized content. You can control cookie settings through your browser preferences.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-white mb-4">8. Children's Privacy</h2>
              <p className="text-sm">
                Our services are not intended for children under 13 years of age. We do not knowingly collect personal 
                information from children under 13. If you are a parent and believe your child has provided us with 
                personal information, please contact us immediately.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-white mb-4">9. International Transfers</h2>
              <p className="text-sm">
                Your information may be transferred to and processed in countries other than your own. 
                We ensure appropriate safeguards are in place to protect your data in accordance with this policy.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-white mb-4">10. Changes to This Policy</h2>
              <p className="text-sm">
                We may update this Privacy Policy from time to time. We will notify you of any changes by posting 
                the new policy on this page and updating the "Last updated" date.
              </p>
            </section>

            <section>
              <h2 className="text-xl font-semibold text-white mb-4">11. Contact Us</h2>
              <p className="text-sm">
                If you have any questions about this Privacy Policy, please contact us at privacy@vesti.com
              </p>
            </section>

            <div className="border-t border-white/10 pt-6 mt-8">
              <p className="text-xs text-white/60">
                Last updated: {new Date().toLocaleDateString()}
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
} 