import { Redirect } from 'expo-router';

import { useApp } from '../store/useApp';

/** Sends people to the right place: quiz, free SOS mode, or the app. */
export default function Index() {
  const onboarded = useApp((s) => s.profile !== null);
  const entitled = useApp((s) => s.entitlement.active);
  if (!onboarded) return <Redirect href="/onboarding" />;
  if (!entitled) return <Redirect href="/sos" />;
  return <Redirect href="/home" />;
}
