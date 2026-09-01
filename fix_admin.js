const fs = require('fs');
const filePath = '/Users/azamxon/Library/CloudStorage/GoogleDrive-ahmadovazamhon2106@gmail.com/Мой диск/TezTopAdmin/app/admin/payments/PaymentsClient.tsx';
let content = fs.readFileSync(filePath, 'utf8');

const target = `  const [cardForm, setCardForm] = useState({
    cardNumber: initialSettings?.p2p_card_number || '8600 1234 5678 9012',
    cardHolder: initialSettings?.p2p_card_holder || 'TEZTOP RASMIY HISOBI',
    bankName: initialSettings?.p2p_card_bank || 'TBC Bank',
    paymentMode: (initialSettings?.payment_mode || 'p2p') as 'p2p' | 'merchant',
  })`;

const replacement = `  const [cardForm, setCardForm] = useState({
    cardNumber: initialSettings?.p2p_card_number || '8600 1234 5678 9012',
    cardHolder: initialSettings?.p2p_card_holder || 'TEZTOP RASMIY HISOBI',
    bankName: initialSettings?.p2p_card_bank || 'TBC Bank',
    paymentMode: (initialSettings?.payment_mode || 'p2p') as 'p2p' | 'merchant',
  })

  import { useEffect } from 'react';
  useEffect(() => {
    if (initialSettings) {
      setCardForm({
        cardNumber: initialSettings.p2p_card_number || '8600 1234 5678 9012',
        cardHolder: initialSettings.p2p_card_holder || 'TEZTOP RASMIY HISOBI',
        bankName: initialSettings.p2p_card_bank || 'TBC Bank',
        paymentMode: (initialSettings.payment_mode || 'p2p') as 'p2p' | 'merchant',
      });
    }
  }, [initialSettings]);`;

if (content.includes(target) && !content.includes('useEffect(() => {')) {
  content = content.replace(target, replacement);
  fs.writeFileSync(filePath, content, 'utf8');
  console.log("Fixed PaymentsClient.tsx in TezTopAdmin");
} else {
  console.log("Could not find target or already fixed");
}
