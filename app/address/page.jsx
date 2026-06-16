import AddressBook from './Addressbook';
import './Addressbook.css';

export const metadata = {
  title: 'Address Book · Nuti-Agma',
  description: 'Manage your saved delivery addresses.',
};

export default function AddressPage() {
  return (
    <main className="ab-page">
      <AddressBook />
    </main>
  );
}