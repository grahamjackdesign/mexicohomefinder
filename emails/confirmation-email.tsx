import {
  Body,
  Container,
  Head,
  Heading,
  Html,
  Link,
  Preview,
  Section,
  Text,
} from "@react-email/components";

interface Props {
  email: string;
}

export function ConfirmationEmail({ email }: Props) {
  return (
    <Html>
      <Head />
      <Preview>You're on the list for Mexico Home Finder /stays</Preview>
      <Body style={body}>
        <Container style={container}>
          <Heading style={h1}>You're on the list.</Heading>

          <Text style={text}>
            Thanks for signing up. We'll email you once — when we open in June
            2026 — with access to the full list of mid-term rentals in San
            Miguel de Allende.
          </Text>

          <Text style={text}>
            Between now and then, you won't hear from us. No newsletter. No
            drip campaign. Just the one email when the doors open.
          </Text>

          <Section style={divider} />

          <Text style={textMuted}>
            We're Graham &amp; the team at Mexico Home Finder. We were digital
            nomads until we settled in San Miguel three years ago, and we're
            building this because we kept watching friends get burned by Airbnb
            fees or ghosted on Facebook looking for long stays here.
          </Text>

          <Text style={textMuted}>
            If you've got questions before launch, reply to this email
            directly — it comes straight to me.
          </Text>

          <Text style={signature}>
            — Graham Jack
            <br />
            <span style={signatureMuted}>San Miguel de Allende</span>
          </Text>

          <Section style={footer}>
            <Text style={footerText}>
              Signed up as: {email}
              <br />
              <Link href="https://mexicohomefinder.com" style={footerLink}>
                mexicohomefinder.com
              </Link>
            </Text>
          </Section>
        </Container>
      </Body>
    </Html>
  );
}

// Styles — using hex values directly since this renders in email clients
const body: React.CSSProperties = {
  backgroundColor: "#faf8f5",
  fontFamily:
    '"Helvetica Neue", Helvetica, Arial, sans-serif',
  margin: 0,
  padding: 0,
};

const container: React.CSSProperties = {
  maxWidth: "560px",
  margin: "0 auto",
  padding: "48px 32px",
  backgroundColor: "#ffffff",
};

const h1: React.CSSProperties = {
  fontFamily: '"Playfair Display", Georgia, serif',
  fontSize: "32px",
  lineHeight: "1.2",
  fontWeight: 400,
  color: "#2d4a34",
  margin: "0 0 24px",
};

const text: React.CSSProperties = {
  fontSize: "16px",
  lineHeight: "1.6",
  color: "#2a2a2a",
  margin: "0 0 16px",
};

const textMuted: React.CSSProperties = {
  fontSize: "14px",
  lineHeight: "1.6",
  color: "#6b6b6b",
  margin: "0 0 14px",
};

const divider: React.CSSProperties = {
  borderTop: "1px solid #e8e2d8",
  margin: "32px 0 24px",
};

const signature: React.CSSProperties = {
  fontSize: "14px",
  lineHeight: "1.6",
  color: "#2a2a2a",
  margin: "24px 0 0",
};

const signatureMuted: React.CSSProperties = {
  color: "#ae7152",
  fontStyle: "italic",
};

const footer: React.CSSProperties = {
  borderTop: "1px solid #e8e2d8",
  marginTop: "40px",
  paddingTop: "20px",
};

const footerText: React.CSSProperties = {
  fontSize: "12px",
  lineHeight: "1.5",
  color: "#9a9a9a",
  margin: 0,
};

const footerLink: React.CSSProperties = {
  color: "#ae7152",
  textDecoration: "none",
};

export default ConfirmationEmail;
