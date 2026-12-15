import { useState } from 'react';

import { Button } from '@actual-app/components/button';
import { Text } from '@actual-app/components/text';
import { theme } from '@actual-app/components/theme';
import { spacing } from '@actual-app/components/tokens';
import { Tooltip } from '@actual-app/components/tooltip';

import { usePrivacyMode } from '#hooks/usePrivacyMode';

type AccountIdentifier = {
  displayValue: string;
  // Omit when the provider only supplies a masked identifier.
  fullValue?: string;
};

export function AccountWithIdentifier({
  name,
  identifier: { displayValue, fullValue },
  mobile,
}: {
  name: string;
  identifier: AccountIdentifier;
  mobile: boolean;
}) {
  const privacyMode = usePrivacyMode();
  const [focused, setFocused] = useState(false);
  const value = fullValue ?? displayValue;
  // Some providers use the identifier as the fallback account name.
  const label =
    name.trim() === value || name.trim() === displayValue ? '' : name;
  if (privacyMode) {
    return label || '••••';
  }
  if (mobile || !fullValue) {
    return (
      <>
        {label}
        <Text style={{ color: theme.pageTextSubdued, fontWeight: 400 }}>
          {label && ' '}
          {value}
        </Text>
      </>
    );
  }
  const details = label ? `${label} · ${value}` : value;
  return (
    <Tooltip
      content={details}
      triggerProps={focused ? { isOpen: true, onOpenChange: setFocused } : {}}
    >
      <Button
        variant="bare"
        aria-label={details}
        onFocusChange={setFocused}
        onPress={() => setFocused(true)}
        style={{
          justifyContent: 'flex-start',
          padding: 0,
          gap: spacing.xs,
          color: theme.tableText,
        }}
      >
        {label && (
          <Text style={{ overflow: 'hidden', textOverflow: 'ellipsis' }}>
            {label}
          </Text>
        )}
        <Text
          style={{
            flexShrink: 0,
            color: theme.pageTextSubdued,
            textDecoration: 'underline dotted',
            textUnderlineOffset: '2px',
          }}
        >
          {displayValue}
        </Text>
      </Button>
    </Tooltip>
  );
}
