import ProfileForm from './profileform';
import './profileform.css';

export const metadata = {
  title: 'My Profile · Nuti-Agma',
  description: 'Edit your personal details and password.',
};

export default function ProfilePage() {
  return (
    <main className="pf-page">
      <ProfileForm />
    </main>
  );
}