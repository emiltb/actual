import { act, fireEvent, render, screen } from '@testing-library/react';
import { describe, expect, it, vi } from 'vitest';

import { AccountWithIdentifier } from '#components/banksync/AccountWithIdentifier';
import { usePrivacyMode } from '#hooks/usePrivacyMode';

import { BankAccountName } from './SelectLinkedAccountsModal';

vi.mock('#hooks/usePrivacyMode', () => ({
  usePrivacyMode: vi.fn(() => false),
}));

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
    expect(
      screen.getByText(mobile ? account.iban : '…0001'),
    ).toBeInTheDocument();
    expect(screen.getByText(mobile ? other.iban : '…0002')).toBeInTheDocument();
  });

  it('shows the fallback IBAN only once', () => {
    const { container } = render(
      <BankAccountName
        account={{ ...account, name: account.iban }}
        syncSource="enableBanking"
        mobile={mobile}
      />,
    );
    expect(container.textContent).toBe(mobile ? account.iban : '…0001');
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

  it('hides the identifier even when used as a fallback name in privacy mode', () => {
    vi.mocked(usePrivacyMode).mockReturnValueOnce(true);
    const { container } = render(
      <BankAccountName
        account={{ ...account, name: account.iban }}
        syncSource="enableBanking"
        mobile={mobile}
      />,
    );
    expect(container.innerHTML).not.toContain('0001');
  });

  it.each(['simpleFin', 'goCardless', 'pluggyai', 'akahu'] as const)(
    'leaves %s unchanged',
    syncSource => {
      const { container } = render(
        <BankAccountName
          account={account}
          syncSource={syncSource}
          mobile={mobile}
        />,
      );
      expect(container.textContent).toBe(account.name);
    },
  );
});

it('shows the full identifier on hover', async () => {
  render(<BankAccountName account={account} syncSource="enableBanking" />);
  fireEvent.mouseOver(screen.getByText('…0001'));
  expect(await screen.findByRole('tooltip')).toHaveTextContent(account.iban);
});

it('shows the full identifier on keyboard focus', async () => {
  render(<BankAccountName account={account} syncSource="enableBanking" />);
  act(() => screen.getByRole('button').focus());
  expect(await screen.findByRole('tooltip')).toHaveTextContent(account.iban);
});

describe.each([false, true])('masked identifiers (mobile=%s)', mobile => {
  it('uses the supplied mask without offering a full value', () => {
    const { container } = render(
      <AccountWithIdentifier
        name="Savings"
        identifier={{ displayValue: 'XX 712' }}
        mobile={mobile}
      />,
    );
    expect(container).toHaveTextContent('Savings XX 712');
    expect(screen.queryByRole('button')).toBeNull();
  });

  it('hides the mask in privacy mode', () => {
    vi.mocked(usePrivacyMode).mockReturnValueOnce(true);
    const { container } = render(
      <AccountWithIdentifier
        name="Savings"
        identifier={{ displayValue: 'XX 712' }}
        mobile={mobile}
      />,
    );
    expect(container.textContent).toBe('Savings');
  });
});
