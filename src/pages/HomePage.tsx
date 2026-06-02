import React, {useState, useCallback, useRef} from 'react';
import {useNavigate} from 'react-router-dom';
import type {CipherMode, Privkey, Pubkey} from "../types/general.ts";
import {
  CodeBadge,
  Container,
  GithubLink,
  Input,
  Label,
  LinkSection,
  Row,
  Section,
  Select,
  TextArea,
  Title,
  ButtonGroup,
  ActionButton,
  CopyNotification
} from "../styles/StyledComponents.ts";
import {GITHUB_ALGORITHM_URL, LONG_TEXT_FILENAME, TEST_TEXTS} from "../types/constants.ts";
import {cleanText} from "../crypto/helpers.ts";
import {generateKeyPair, encrypt, decrypt} from "../crypto/rsa.ts";

const HomePage: React.FC = () => {
  const navigate = useNavigate();

  const [message, setMessage] = useState<string>('CRYPTO');
  const [cipherMode, setCipherMode] = useState<CipherMode>('encrypt');
  const [showCopyNotification, setShowCopyNotification] = useState(false);
  const [longText, setLongText] = useState<string>('');
  const [isLoadingLongText, setIsLoadingLongText] = useState(false);

  const [pubkey, setPubkey] = useState<Pubkey>({e: 65537n, n: 0n});
  const [privkey, setPrivkey] = useState<Privkey>({d: 0n, n: 0n});
  const [p, setP] = useState<bigint>(0n);
  const [q, setQ] = useState<bigint>(0n);
  const [diffPQ, setDiffPQ] = useState<bigint>(0n);

  const [manualE, setManualE] = useState<string>('65537');
  const [manualD, setManualD] = useState<string>('');
  const [manualN, setManualN] = useState<string>('');

  const [bits, setBits] = useState<number>(8);
  const [primalityTests, setPrimalityTests] = useState<number>(5);

  const [cipherText, setCipherText] = useState<string>('');
  const [isProcessing, setIsProcessing] = useState<boolean>(false);

  const [isDragActive, setIsDragActive] = useState<boolean>(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileUpload = (file: File) => {
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      const cleaned = cleanText(content);
      setMessage(cleaned);
    };
    reader.readAsText(file);
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFileUpload(file);
    if (fileInputRef.current) fileInputRef.current.value = '';
  };

  const triggerFileInput = () => {
    fileInputRef.current?.click();
  };

  const handleDragOver = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(true);
  };

  const handleDragLeave = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
  };

  const handleDrop = (e: React.DragEvent<HTMLDivElement>) => {
    e.preventDefault();
    e.stopPropagation();
    setIsDragActive(false);
    const file = e.dataTransfer.files?.[0];
    if (file && file.type === 'text/plain') {
      handleFileUpload(file);
    } else {
      alert('Пожалуйста, перетащите текстовый файл (.txt)');
    }
  };

  const downloadCipherText = () => {
    if (!cipherText || cipherText === 'Ошибка: проверьте ключи и сообщение' || cipherText === 'Сначала сгенерируйте или введите ключ') {
      alert('Нет корректного текста для скачивания');
      return;
    }
    const blob = new Blob([cipherText], {type: 'text/plain'});
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = cipherMode === 'encrypt' ? 'ciphertext.txt' : 'decrypted.txt';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const handleGenerateKeyPair = useCallback(() => {
    try {
      const eNum = BigInt(manualE);
      const {keypair, p: genP, q: genQ} = generateKeyPair(bits, primalityTests, eNum);
      setPubkey(keypair.pubkey);
      setPrivkey(keypair.privkey);
      setP(genP);
      setQ(genQ);
      setDiffPQ(genP > genQ ? genP - genQ : genQ - genP);
      setManualE(keypair.pubkey.e.toString());
      setManualD(keypair.privkey.d.toString());
      setManualN(keypair.pubkey.n.toString());
    } catch (err) {
      console.error(err);
      alert('Ошибка генерации ключей: проверьте параметры');
    }
  }, [bits, primalityTests, manualE]);

  const applyManualKeys = useCallback(() => {
    try {
      const eNum = BigInt(manualE);
      const dNum = manualD ? BigInt(manualD) : 0n;
      const nNum = manualN ? BigInt(manualN) : 0n;
      if (nNum === 0n) {
        alert('n не может быть нулём');
        return;
      }
      setPubkey({e: eNum, n: nNum});
      setPrivkey({d: dNum, n: nNum});
      setP(0n);
      setQ(0n);
      setDiffPQ(0n);
    } catch (err) {
      console.error(err);
      alert('Некорректные числа в ключах');
    }
  }, [manualE, manualD, manualN]);

  const performOperation = useCallback(() => {
    if (!message.trim()) {
      setCipherText('');
      return;
    }

    setIsProcessing(true);
    setTimeout(() => {
      try {
        if (cipherMode === 'encrypt') {
          if (!pubkey.n) {
            setCipherText('Сначала сгенерируйте или введите ключ');
          } else {
            const result = encrypt(message, pubkey);
            setCipherText(result);
          }
        } else {
          if (!privkey.d || !privkey.n) {
            setCipherText('Сначала сгенерируйте или введите ключ');
          } else {
            const result = decrypt(message, privkey);
            setCipherText(result);
          }
        }
      } catch (err) {
        console.error(err);
        setCipherText('Ошибка: проверьте ключи и сообщение');
      } finally {
        setIsProcessing(false);
      }
    }, 10);
  }, [message, cipherMode, pubkey, privkey]);

  const handleMessageChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
    setMessage(cleanText(e.target.value));
  };

  const insertTestText = (text: string) => {
    setMessage(text);
  };

  const copyToClipboard = async (text: string) => {
    if (!text) return;
    try {
      await navigator.clipboard.writeText(text);
      setShowCopyNotification(true);
      setTimeout(() => setShowCopyNotification(false), 2000);
    } catch (err) {
      console.error('Failed to copy:', err);
    }
  };

  const loadLongText = async () => {
    if (longText) return setMessage(longText);
    setIsLoadingLongText(true);
    let text = "THISISAFALLBACKTEXTIFYOUDONTHAVETHEFILEINPUBLICFOLDER";
    try {
      const response = await fetch(LONG_TEXT_FILENAME);
      text = cleanText(await response.text());
    } catch (error) {
      console.error('Failed to load text file:', error);
    } finally {
      setLongText(text);
      setMessage(text);
      setIsLoadingLongText(false);
    }
  };

  const sendToAnalysis = () => {
    if (!cipherText || cipherText === 'Ошибка: проверьте ключи и сообщение' || cipherText === 'Сначала сгенерируйте или введите ключ') {
      alert('Сначала выполните операцию, чтобы получить шифротекст');
      return;
    }
    navigate('/analysis', {
      state: {
        ciphertext: cipherText,
        e: pubkey.e.toString(),
        n: pubkey.n.toString()
      }
    });
  };

  return (
    <Container>
      <Title>RSA</Title>

      <Section>
        <Label>Сообщение ({message.length})</Label>
        <div
          onDragOver={handleDragOver}
          onDragLeave={handleDragLeave}
          onDrop={handleDrop}
          style={{
            position: 'relative',
            border: isDragActive ? '2px dashed #3b82f6' : '2px solid transparent',
            borderRadius: '16px',
            transition: 'border 0.2s ease'
          }}
        >
          <TextArea
            value={message}
            onChange={handleMessageChange}
            placeholder="Введите сообщение или перетащите .txt файл..."
          />
        </div>
        <ButtonGroup>
          <ActionButton onClick={() => insertTestText(TEST_TEXTS.short)}>Короткий</ActionButton>
          <ActionButton onClick={loadLongText} disabled={isLoadingLongText}>
            {isLoadingLongText ? 'Загрузка...' : 'Длинный'}
          </ActionButton>
          <ActionButton onClick={() => insertTestText(TEST_TEXTS.alphabet)}>Алфавит</ActionButton>
          <ActionButton onClick={triggerFileInput}>
            📂 Загрузить файл
          </ActionButton>
          <input
            type="file"
            accept=".txt"
            ref={fileInputRef}
            onChange={handleFileSelect}
            style={{display: 'none'}}
          />
        </ButtonGroup>
      </Section>

      <Row>
        <Section>
          <Label>Длина p, q (бит)</Label>
          <Input
            type="number"
            value={bits}
            onChange={(e) => setBits(parseInt(e.target.value) || 8)}
            min={4}
            max={64}
          />
        </Section>
        <Section>
          <Label>Проверок Ферма (t)</Label>
          <Input
            type="number"
            value={primalityTests}
            onChange={(e) => setPrimalityTests(parseInt(e.target.value) || 5)}
            min={1}
            max={20}
          />
        </Section>
      </Row>

      <Section>
        <Label>🔑 Ключевая пара</Label>
        <ButtonGroup>
          <ActionButton $variant="primary" onClick={handleGenerateKeyPair}>
            🎲 Сгенерировать ключи
          </ActionButton>
          <ActionButton onClick={applyManualKeys}>
            Применить ручные ключи
          </ActionButton>
        </ButtonGroup>
        {p !== 0n && q !== 0n && (
          <div style={{
            marginTop: '0.75rem',
            fontSize: '0.85rem',
            background: '#f8f9fa',
            padding: '0.75rem',
            borderRadius: '12px',
            wordBreak: 'break-all',
            maxWidth: '100%',
            overflowX: 'auto'
          }}>
            <div><strong>p:</strong> {p.toString()}</div>
            <div><strong>q:</strong> {q.toString()}</div>
            <div><strong>|p - q|:</strong> {diffPQ.toString()}</div>
          </div>
        )}
      </Section>

      <Row>
        <Section>
          <Label>e (открытая экспонента)</Label>
          <Input value={manualE} onChange={(e) => setManualE(e.target.value)} placeholder="65537"/>
        </Section>
        <Section>
          <Label>d (закрытая экспонента)</Label>
          <Input value={manualD} onChange={(e) => setManualD(e.target.value)} placeholder="d"/>
        </Section>
      </Row>
      <Section>
        <Label>n (модуль)</Label>
        <Input value={manualN} onChange={(e) => setManualN(e.target.value)} placeholder="n = p * q"/>
      </Section>

      <Row>
        <Section>
          <Label>⚙️ Режим</Label>
          <Select
            value={cipherMode}
            onChange={(e) => setCipherMode(e.target.value as CipherMode)}
          >
            <option value="encrypt">🔒 Шифрование</option>
            <option value="decrypt">🔓 Расшифрование</option>
          </Select>
        </Section>
      </Row>
      <Row>
        <Section style={{display: 'flex', alignItems: 'flex-end'}}>
          <ActionButton
            $variant="primary"
            onClick={performOperation}
            disabled={isProcessing}
          >
            {isProcessing ? 'Выполняется...' : 'Выполнить'}
          </ActionButton>
        </Section>
      </Row>

      <Section>
        <Label>{cipherMode === 'encrypt' ? 'Шифротекст' : 'Расшифрованный текст'}</Label>
        <TextArea value={cipherText} readOnly placeholder="Результат появится здесь после нажатия 'Выполнить'..."/>
        {cipherText && cipherText !== 'Ошибка: проверьте ключи и сообщение' && cipherText !== 'Сначала сгенерируйте или введите ключ' && (
          <ButtonGroup>
            <ActionButton $variant="success" onClick={() => copyToClipboard(cipherText)}>
              📋 Копировать {cipherMode === 'encrypt' ? 'шифротекст' : 'текст'}
            </ActionButton>
            <ActionButton onClick={() => setMessage(cipherText)}>
              📋 Копировать в сообщение
            </ActionButton>
            <ActionButton onClick={downloadCipherText}>
              💾 Скачать как .txt
            </ActionButton>
            {cipherMode === 'encrypt' && pubkey.n !== 0n && (
              <ActionButton onClick={sendToAnalysis}>
                Отправить на анализ
              </ActionButton>
            )}
          </ButtonGroup>
        )}
      </Section>

      <LinkSection>
        <GithubLink href={GITHUB_ALGORITHM_URL} target="_blank" rel="noopener noreferrer">
          <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="currentColor">
            <path
              d="M12 0C5.37 0 0 5.37 0 12c0 5.3 3.438 9.8 8.205 11.387.6.113.82-.26.82-.58 0-.287-.01-1.05-.015-2.06-3.338.726-4.042-1.61-4.042-1.61-.546-1.387-1.333-1.756-1.333-1.756-1.09-.745.082-.73.082-.73 1.205.085 1.84 1.237 1.84 1.237 1.07 1.834 2.807 1.304 3.492.997.108-.775.418-1.305.762-1.605-2.665-.3-5.466-1.332-5.466-5.93 0-1.31.468-2.38 1.235-3.22-.123-.3-.535-1.52.117-3.16 0 0 1.008-.322 3.3 1.23.96-.267 1.98-.4 3-.405 1.02.005 2.04.138 3 .405 2.29-1.552 3.297-1.23 3.297-1.23.653 1.64.24 2.86.118 3.16.768.84 1.233 1.91 1.233 3.22 0 4.61-2.804 5.62-5.476 5.92.43.37.824 1.102.824 2.22 0 1.602-.015 2.894-.015 3.287 0 .322.216.698.83.578C20.565 21.795 24 17.295 24 12c0-6.63-5.37-12-12-12z"/>
          </svg>
          Посмотреть алгоритм на GitHub
          <CodeBadge>rsa.ts</CodeBadge>
        </GithubLink>
      </LinkSection>

      <CopyNotification $show={showCopyNotification}>
        ✓ Скопировано в буфер обмена
      </CopyNotification>
    </Container>
  );
};

export default HomePage;