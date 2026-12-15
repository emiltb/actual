import { render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { BankAccountName } from './SelectLinkedAccountsModal';

vi.mock('#hooks/usePrivacyMode', () => ({ usePrivacyMode: () => false }));

const account = {
  account_id: 'a',
  name: 'Alex',
  institution: 'Test',
  balance: 0,
  iban: 'FI0000000000000001',
};

describe.each([false, true])('BankAccountName (mobile=%s)', mobile => {
  it('distinguishes accounts with identical names and balances', () => {
    const other = { ...account, account_id: 'b', iban: 'FI0000000000000002' };
    render(
      <>
        {[account, other].map(item => (
          <div key={item.account_id}>
            <BankAccountName
              account={item}
              syncSource="enableBanking"
              mobile={mobile}
            />
          </div>
        ))}
      </>,
    );
    expect(screen.getAllByText('Alex')).toHaveLength(2);
    expect(screen.getByText(account.iban)).toBeInTheDocument();
    expect(screen.getByText(other.iban)).toBeInTheDocument();
  });

  it('shows the fallback IBAN only once', () => {
    const { container } = render(
      <BankAccountName
        account={{ ...account, name: account.iban }}
        syncSource="enableBanking"
        mobile={mobile}
      />,
    );
    expect(container.textContent).toBe(account.iban);
  });

  it.each([undefined, '  '])('handles an absent or blank IBAN (%s)', iban => {
    const { container } = render(
      <BankAccountName
        account={{ ...account, iban }}
        syncSource="enableBanking"
        mobile={mobile}
      />,
    );
    expect(container.textContent).toBe(account.name);
  });

  it('leaves other providers unchanged', () => {
    const { container } = render(
      <BankAccountName
        account={account}
        syncSource="simpleFin"
        mobile={mobile}
      />,
    );
    expect(container.textContent).toBe(account.name);
  });
});
