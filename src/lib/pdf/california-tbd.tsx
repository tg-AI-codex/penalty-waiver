import {
  Document,
  Page,
  Text,
  View,
  StyleSheet,
  Font,
} from '@react-pdf/renderer';
import type { Citation, User } from '@/db/schema';

// @react-pdf ships Times-Roman as a built-in font — matches the court's
// expectation for 12pt serif pleadings.
Font.register({
  family: 'Times-Roman',
  src: 'Times-Roman',
});

/**
 * California Trial by Written Declaration template.
 * Grounded in CVC § 40902 and the standard TR-205 (Request for Trial by
 * Written Declaration) companion declaration.
 *
 * This intentionally keeps the layout close to what a Superior Court clerk
 * is accustomed to: 8.5 x 11 letter, 1" margins, numbered line paper feel.
 */

const styles = StyleSheet.create({
  page: {
    paddingTop: 72, // 1 inch
    paddingBottom: 72,
    paddingHorizontal: 72,
    fontFamily: 'Times-Roman',
    fontSize: 12,
    lineHeight: 1.5,
    color: '#111',
  },
  header: {
    textAlign: 'center',
    marginBottom: 18,
  },
  courtName: {
    fontSize: 13,
    textTransform: 'uppercase',
    letterSpacing: 1.5,
  },
  county: {
    fontSize: 12,
    marginTop: 2,
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  captionTable: {
    flexDirection: 'row',
    borderTopWidth: 1,
    borderBottomWidth: 1,
    borderColor: '#111',
    marginVertical: 16,
  },
  captionLeft: {
    flex: 1,
    paddingVertical: 8,
    paddingRight: 8,
    borderRightWidth: 1,
    borderColor: '#111',
  },
  captionRight: {
    flex: 1,
    paddingVertical: 8,
    paddingLeft: 8,
  },
  captionLabel: {
    fontSize: 9,
    letterSpacing: 1,
    textTransform: 'uppercase',
    color: '#555',
    marginBottom: 4,
  },
  partyName: {
    fontWeight: 'bold',
    fontSize: 12,
  },
  title: {
    textAlign: 'center',
    fontSize: 13,
    fontWeight: 'bold',
    textTransform: 'uppercase',
    letterSpacing: 0.5,
    marginVertical: 20,
  },
  paragraph: {
    textIndent: 28,
    marginBottom: 10,
    textAlign: 'justify',
  },
  numbered: {
    flexDirection: 'row',
    marginBottom: 10,
  },
  numberCell: {
    width: 24,
  },
  numberedBody: {
    flex: 1,
    textAlign: 'justify',
  },
  signatureBlock: {
    marginTop: 40,
  },
  signatureRow: {
    flexDirection: 'row',
    justifyContent: 'space-between',
    marginTop: 28,
  },
  signatureCell: {
    width: '45%',
  },
  signatureLabel: {
    borderTopWidth: 1,
    borderColor: '#111',
    paddingTop: 4,
    fontSize: 10,
    color: '#555',
    textTransform: 'uppercase',
    letterSpacing: 1,
  },
  footnote: {
    position: 'absolute',
    bottom: 40,
    left: 72,
    right: 72,
    fontSize: 8,
    color: '#999',
    textAlign: 'center',
    letterSpacing: 0.5,
  },
  // Watermark overlay
  watermarkContainer: {
    position: 'absolute',
    top: 0,
    left: 0,
    right: 0,
    bottom: 0,
    justifyContent: 'center',
    alignItems: 'center',
  },
  watermarkText: {
    fontSize: 90,
    color: '#000',
    opacity: 0.08,
    transform: 'rotate(-28deg)',
    fontWeight: 'bold',
    letterSpacing: 8,
  },
});

interface TbdPdfProps {
  citation: Citation;
  defendant: Pick<User, 'fullName' | 'email'>;
  preview: boolean;
}

function formatDate(value: string | Date | null | undefined): string {
  if (!value) return '__________';
  const d = typeof value === 'string' ? new Date(value) : value;
  if (Number.isNaN(d.getTime())) return String(value);
  return d.toLocaleDateString('en-US', {
    year: 'numeric',
    month: 'long',
    day: 'numeric',
  });
}

function countyFromCourt(courtName: string | null | undefined): string {
  if (!courtName) return '__________';
  const match = courtName.match(/County of ([A-Za-z ]+)/i);
  return match ? match[1].trim().toUpperCase() : '__________';
}

function fineDollars(cents: number | null | undefined): string {
  if (cents == null) return '__________';
  return `$${(cents / 100).toFixed(2)}`;
}

export function CaliforniaTbdDocument({ citation, defendant, preview }: TbdPdfProps) {
  const county = countyFromCourt(citation.courtName);
  const defendantName = defendant.fullName || '__________';
  const citationNo = citation.citationNumber || '__________';
  const violationCode = citation.violationCode || '__________';
  const violationDesc = citation.violationDescription || '__________';
  const violationDate = formatDate(citation.violationDate);
  const violationLoc = citation.violationLocation || '__________';
  const agency = citation.agency || '__________';
  const officer = citation.officerName
    ? `${citation.officerName}${citation.officerBadge ? `, Badge No. ${citation.officerBadge}` : ''}`
    : '__________';
  const fine = fineDollars(citation.fineAmount);
  const today = formatDate(new Date());

  return (
    <Document
      title={`TBD Declaration — ${citationNo}`}
      author={defendant.fullName}
      subject="California Trial by Written Declaration"
    >
      <Page size="LETTER" style={styles.page}>
        {/* Caption block */}
        <View style={styles.header}>
          <Text style={styles.courtName}>Superior Court of California</Text>
          <Text style={styles.county}>County of {county}</Text>
        </View>

        <View style={styles.captionTable}>
          <View style={styles.captionLeft}>
            <Text style={styles.captionLabel}>The People of the State of California</Text>
            <Text style={{ fontSize: 11 }}>Plaintiff,</Text>
            <Text style={{ fontSize: 11 }}>vs.</Text>
            <Text style={[styles.partyName, { marginTop: 6 }]}>{defendantName}</Text>
            <Text style={{ fontSize: 11 }}>Defendant.</Text>
          </View>
          <View style={styles.captionRight}>
            <Text style={styles.captionLabel}>Citation No.</Text>
            <Text style={{ fontSize: 11, marginBottom: 8 }}>{citationNo}</Text>
            <Text style={styles.captionLabel}>Declaration</Text>
            <Text style={{ fontSize: 11 }}>Contesting citation pursuant to</Text>
            <Text style={{ fontSize: 11 }}>Cal. Veh. Code § 40902</Text>
          </View>
        </View>

        <Text style={styles.title}>
          Declaration in Support of Trial by Written Declaration
        </Text>

        <Text style={styles.paragraph}>
          I, <Text style={{ fontWeight: 'bold' }}>{defendantName}</Text>, the defendant
          named above, respectfully submit this declaration pursuant to California
          Vehicle Code § 40902 in support of my not-guilty plea and request that the
          citation referenced above be dismissed.
        </Text>

        <Numbered n="1.">
          <Text>
            On <Text style={{ fontWeight: 'bold' }}>{violationDate}</Text>, at
            approximately {citation.violationTime || '__________'}, I was issued
            Citation No. <Text style={{ fontWeight: 'bold' }}>{citationNo}</Text> at
            or near <Text style={{ fontWeight: 'bold' }}>{violationLoc}</Text>.
          </Text>
        </Numbered>

        <Numbered n="2.">
          <Text>
            The citation was issued by {officer} of {agency}, alleging a violation
            of California Vehicle Code § <Text style={{ fontWeight: 'bold' }}>{violationCode}</Text>
            {' '}(<Text style={{ fontStyle: 'italic' }}>{violationDesc}</Text>),
            with a bail amount of <Text style={{ fontWeight: 'bold' }}>{fine}</Text>.
          </Text>
        </Numbered>

        <Numbered n="3.">
          <Text>
            {citation.notes ||
              'I respectfully contest the citation on the following grounds: [describe the facts and circumstances that show the alleged violation did not occur, the evidence is insufficient, or an affirmative defense applies].'}
          </Text>
        </Numbered>

        <Numbered n="4.">
          <Text>
            For the foregoing reasons, I respectfully request that this Court find me
            not guilty and dismiss the citation in its entirety.
          </Text>
        </Numbered>

        <View style={styles.signatureBlock}>
          <Text>
            I declare under penalty of perjury under the laws of the State of
            California that the foregoing is true and correct.
          </Text>
          <View style={styles.signatureRow}>
            <View style={styles.signatureCell}>
              <Text>{today}</Text>
              <Text style={styles.signatureLabel}>Date</Text>
            </View>
            <View style={styles.signatureCell}>
              <Text>&nbsp;</Text>
              <Text style={styles.signatureLabel}>Signature of Defendant</Text>
            </View>
          </View>
        </View>

        <Text style={styles.footnote}>
          Prepared with Appeal Counsel · Not legal advice · Defendant retains full
          responsibility for filing and for the accuracy of the facts asserted above.
        </Text>

        {preview ? (
          <View style={styles.watermarkContainer} fixed>
            <Text style={styles.watermarkText}>PREVIEW</Text>
          </View>
        ) : null}
      </Page>
    </Document>
  );
}

function Numbered({ n, children }: { n: string; children: React.ReactNode }) {
  return (
    <View style={styles.numbered}>
      <Text style={styles.numberCell}>{n}</Text>
      <View style={styles.numberedBody}>{children}</View>
    </View>
  );
}
