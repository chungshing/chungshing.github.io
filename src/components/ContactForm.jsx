import { useState } from 'react';
import { EMAIL } from '../data/site.js';

export default function ContactForm() {
    const [form, setForm] = useState({ name: '', email: '', message: '' });
    const [draftRequested, setDraftRequested] = useState(false);

    const update = (field) => (e) => setForm((f) => ({ ...f, [field]: e.target.value }));

    const handleSubmit = (e) => {
        e.preventDefault();
        const subject = encodeURIComponent(`Portfolio contact — ${form.name || 'no name'}`);
        const body = encodeURIComponent(`${form.message}\n\n— ${form.name} (${form.email})`);
        window.location.href = `mailto:${EMAIL}?subject=${subject}&body=${body}`;
        setDraftRequested(true);
    };

    return (
        <form
            className='contact-form'
            onSubmit={handleSubmit}
            onChange={() => setDraftRequested(false)}
        >
            <div className='form-row'>
                <label className='mono' htmlFor='name'>
                    name
                </label>
                <input
                    id='name'
                    autoComplete='name'
                    required
                    value={form.name}
                    onChange={update('name')}
                />
            </div>
            <div className='form-row'>
                <label className='mono' htmlFor='email'>
                    email
                </label>
                <input
                    id='email'
                    type='email'
                    autoComplete='email'
                    required
                    value={form.email}
                    onChange={update('email')}
                />
            </div>
            <div className='form-row'>
                <label className='mono' htmlFor='message'>
                    message
                </label>
                <textarea
                    id='message'
                    rows={4}
                    required
                    value={form.message}
                    onChange={update('message')}
                />
            </div>
            <button type='submit' className='mono form-submit'>
                open email app →
            </button>
            <div role='status'>
                {draftRequested && (
                    <p className='form-sent mono'>
                        Send the draft in your email app. If it didn’t open, email{' '}
                        <a href={`mailto:${EMAIL}`}>{EMAIL}</a>.
                    </p>
                )}
            </div>
        </form>
    );
}
