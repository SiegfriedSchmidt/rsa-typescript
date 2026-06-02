import React, {useState, useCallback} from 'react';
import {
  PageContainer,
  Section,
  Label,
  Input,
  TextArea,
  ButtonGroup,
  ActionButton,
  LinkSection,
  GithubLink,
  CodeBadge,
  Row,
  GuessedKeyDisplay,
} from '../styles/StyledComponents';
import {GITHUB_ALGORITHM2_URL} from "../types/constants.ts";
import {factorize} from "../crypto/analysis.ts";
import {generateKeyPair, decrypt} from "../crypto/rsa.ts";
import {cleanText} from "../crypto/helpers.ts";
import {useLocation} from "react-router-dom";

const AnalysisPage: React.FC = () => {
  const location = useLocation();
  const initialState = location.state as { ciphertext?: string; e?: string; n?: string } | null;

  const [ciphertext, setCiphertext] = useState<string>(initialState?.ciphertext || '');
  const [eInput, setEInput] = useState<string>(initialState?.e || '65537');
  const [nInput, setNInput] = useState<string>(initialState?.n || '');
  const [iterationsLimit, setIterationsLimit] = useState<number>(1000);
  const [factorResult, setFactorResult] = useState<{ p: bigint; q: bigint; d: bigint } | null>(null);
  const [error, setError] = useState<string>('');
  const [isLoading, setIsLoading] = useState<boolean>(false);
  const [decryptedMessage, setDecryptedMessage] = useState<string>('');

  const handleFactorize = useCallback(() => {
    setError('');
    setFactorResult(null);
    setDecryptedMessage('');
    setIsLoading(true);

    setTimeout(() => {
      let e: bigint, n: bigint;
      try {
        e = BigInt(eInput);
        n = BigInt(nInput);
        if (n <= 1) return setError('n должно быть больше 1');
      } catch {
        setError('Некорректные числа e или n');
        setIsLoading(false);
        return;
      }

      const factors = factorize(n, iterationsLimit);
      if (!factors) {
        setError(`Не удалось разложить n за ${iterationsLimit} итераций. Попробуйте увеличить лимит.`);
        setIsLoading(false);
        return;
      }

      const [p, q] = factors;
      try {
        const {keypair} = generateKeyPair(0, 0, e, p, q);
        setFactorResult({
          p,
          q,
          d: keypair.privkey.d
        });

        if (ciphertext.trim()) {
          try {
            const decrypted = decrypt(cleanText(ciphertext), keypair.privkey);
            setDecryptedMessage(decrypted);
          } catch (decErr) {
            console.error(decErr);
            setError('Ошибка при расшифровании: проверьте формат шифротекста');
          }
        }
      } catch (err) {
        setError('Ошибка при вычислении d: ' + (err instanceof Error ? err.message : String(err)));
      } finally {
        setIsLoading(false);
      }
    }, 10);
  }, [eInput, nInput, ciphertext, iterationsLimit]);

  return (
    <PageContainer>
      <Section>
        <Label>Атака на RSA (факторизация n)</Label>
        <Row>
          <Section>
            <Label>e (открытая экспонента)</Label>
            <Input
              value={eInput}
              onChange={(e) => setEInput(e.target.value)}
              placeholder="65537"
            />
          </Section>
          <Section>
            <Label>n (модуль)</Label>
            <Input
              value={nInput}
              onChange={(e) => setNInput(e.target.value)}
              placeholder="введите n"
            />
          </Section>
        </Row>
        <Section>
          <Label>Количество итераций для перебора</Label>
          <Input
            type="number"
            value={iterationsLimit}
            onChange={(e) => setIterationsLimit(parseInt(e.target.value) || 1)}
            min={100}
            step={1000}
          />
        </Section>
        <ButtonGroup>
          <ActionButton $variant="primary" onClick={handleFactorize} disabled={isLoading}>
            {isLoading ? '⏳ Факторизация...' : '🔍 Факторизовать n'}
          </ActionButton>
        </ButtonGroup>
      </Section>

      {error && (
        <div style={{
          color: '#dc2626',
          background: '#fee2e2',
          padding: '0.75rem',
          borderRadius: '12px',
          marginBottom: '1rem'
        }}>
          ❌ {error}
        </div>
      )}

      {factorResult && (
        <>
          <GuessedKeyDisplay style={{borderColor: '#3b82f6', background: '#eff6ff'}}>
            <div className="label">🔑 Найденные множители</div>
            <div style={{wordBreak: 'break-all'}}>
              <strong>p:</strong> {factorResult.p.toString()}<br/>
              <strong>q:</strong> {factorResult.q.toString()}
            </div>
            <div style={{marginTop: '1rem'}}>
              <strong>d (закрытая экспонента):</strong> {factorResult.d.toString()}
            </div>
          </GuessedKeyDisplay>
        </>
      )}

      <Section>
        <Label>Зашифрованный текст</Label>
        <TextArea
          value={ciphertext}
          onChange={(e) => setCiphertext(e.target.value)}
          placeholder="Введите шифротекст (цифры, разделённые пробелами или символы)"
          rows={3}
        />
      </Section>

      {decryptedMessage && (
        <Section>
          <Label>Расшифрованный текст</Label>
          <div style={{
            background: '#f0fdf4',
            border: '1px solid #86efac',
            borderRadius: '16px',
            padding: '1rem',
            wordBreak: 'break-word',
            fontFamily: 'monospace'
          }}>
            {decryptedMessage}
          </div>
        </Section>
      )}

      <LinkSection>
        <GithubLink href={GITHUB_ALGORITHM2_URL} target="_blank" rel="noopener noreferrer">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
            <path
              d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.387.6.113.82-.26.82-.58 0-.287-.01-1.05-.015-2.06-3.338.726-4.042-1.61-4.042-1.61-.546-1.387-1.333-1.756-1.333-1.756-1.09-.745.082-.73.082-.73 1.205.085 1.84 1.237 1.84 1.237 1.07 1.834 2.807 1.304 3.492.997.108-.775.418-1.305.762-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.468-2.38 1.235-3.22-.123-.3-.535-1.52.117-3.16 0 0 1.008-.322 3.3 1.23.96-.267 1.98-.4 3-.405 1.02.005 2.04.138 3 .405 2.29-1.552 3.297-1.23 3.297-1.23.653 1.64.24 2.86.118 3.16.768.84 1.233 1.91 1.233 3.22 0 4.61-2.804 5.62-5.476 5.92.43.37.824 1.102.824 2.22 0 1.602-.015 2.894-.015 3.287 0 .322.216.698.83.578C20.565 21.795 24 17.295 24 12c0-6.63-5.37-12-12-12z"/>
          </svg>
          Посмотреть алгоритм на GitHub
          <CodeBadge>analysis.ts</CodeBadge>
        </GithubLink>
      </LinkSection>
    </PageContainer>
  );
};

export default AnalysisPage;