import React from 'react';

const PrivacyPolicy = () => (
    <div className="max-w-3xl mx-auto py-12 px-4">
        <h1 className="text-3xl font-bold mb-6">Privacy Policy</h1>
        <p className="mb-4">Last updated: June 26, 2025</p>
        <p className="mb-4">
            Your privacy is very important to us. This Privacy Policy explains how we collect, use, and protect your information when you use our application, which allows you to upload your image and see it dressed in various outfits. Please read this policy carefully to understand our practices regarding your information.
        </p>
        <h2 className="text-xl font-semibold mt-8 mb-2">Information We Collect</h2>
        <ul className="list-disc ml-6 mb-4">
            <li><strong>Email Address:</strong> We collect your email address for authentication and communication purposes.</li>
            <li><strong>Visited Website:</strong> We collect information about the website you visit to provide and improve our service.</li>
            <li><strong>User Images:</strong> <span className="font-bold text-green-700">We do <u>not</u> store, save, or retain any images you upload. All image processing is performed in-memory and images are deleted immediately after processing.</span></li>
        </ul>
        <h2 className="text-xl font-semibold mt-8 mb-2">How We Use Your Information</h2>
        <ul className="list-disc ml-6 mb-4">
            <li>To authenticate your account and provide access to the app.</li>
            <li>To communicate with you regarding updates, support, or important information.</li>
            <li>To analyze usage patterns and improve our service.</li>
        </ul>
        <h2 className="text-xl font-semibold mt-8 mb-2">User Images</h2>
        <p className="mb-4">
            When you upload an image to use our dressing feature, your image is processed temporarily and is <span className="font-bold text-green-700">never stored or retained</span> on our servers or any third-party storage. Once the processing is complete and the result is delivered to you, your image is permanently deleted from our systems.
        </p>
        <h2 className="text-xl font-semibold mt-8 mb-2">Disclosure of Your Information</h2>
        <p className="mb-4">
            We do not sell, trade, or otherwise transfer your personal information to outside parties. We may disclose your email address only if required by law or to protect our rights.
        </p>
        <h2 className="text-xl font-semibold mt-8 mb-2">Security</h2>
        <p className="mb-4">
            We implement industry-standard security measures to protect your information. However, please note that no method of transmission over the Internet or electronic storage is 100% secure.
        </p>
        <h2 className="text-xl font-semibold mt-8 mb-2">Children&apos;s Privacy</h2>
        <p className="mb-4">
            Our service is not intended for children under the age of 13. We do not knowingly collect personal information from children under 13. If you believe a child has provided us with personal information, please contact us and we will promptly delete such information.
        </p>
        <h2 className="text-xl font-semibold mt-8 mb-2">Changes to This Privacy Policy</h2>
        <p className="mb-4">
            We may update our Privacy Policy from time to time. Any changes will be posted on this page with an updated effective date.
        </p>
        <h2 className="text-xl font-semibold mt-8 mb-2">Contact Us</h2>
        <p>If you have any questions or concerns about this Privacy Policy, please contact us.</p>
    </div>
);

export default PrivacyPolicy;
