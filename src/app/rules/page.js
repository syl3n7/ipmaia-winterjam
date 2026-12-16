'use client';

import React, { useState, useEffect } from 'react';
import { Download, FileText } from 'lucide-react';
import Background from "../../components/Background";
import { useBackground } from "../../contexts/BackgroundContext";
import { useFrontPageSettings } from "../../hooks/useFrontPageSettings";
import { useLatestArchive } from "../../hooks/useLatestArchive";

export default function Page() {
  const [pdfUrl, setPdfUrl] = useState('/WinterJam_Rulebook.pdf');
  const [currentGameJam, setCurrentGameJam] = useState(null);
  const { frontPageSettings } = useFrontPageSettings();
  const latestArchiveUrl = useLatestArchive();
  const [hasEventEnded, setHasEventEnded] = useState(false);
  const [hasEventStarted, setHasEventStarted] = useState(false);
  const [registrationOpen, setRegistrationOpen] = useState(false);
  const [registrationClosed, setRegistrationClosed] = useState(false);
  const [noActiveJam, setNoActiveJam] = useState(false);
  const { bannerImage } = useBackground();

  // Track if user has scrolled to bottom
  useEffect(() => {
    const handleScroll = () => {
      const scrollPosition = window.scrollY + window.innerHeight;
      const documentHeight = document.documentElement.scrollHeight;
      const distanceFromBottom = documentHeight - scrollPosition;
      
      console.log('📜 Scroll detected:', {
        scrollPosition,
        documentHeight,
        distanceFromBottom
      });
      
      // Check if user has scrolled to within 200px of the bottom
      if (distanceFromBottom <= 200) {
        // Mark rules as read with current timestamp
        const timestamp = new Date().toISOString();
        localStorage.setItem('rulesReadComplete', timestamp);
        console.log('✅ Rules marked as read at:', timestamp);
        console.log('📦 localStorage check:', localStorage.getItem('rulesReadComplete'));
      }
    };

    // Check on initial load in case user is at bottom
    setTimeout(handleScroll, 1000);

    window.addEventListener('scroll', handleScroll, { passive: true });
    document.addEventListener('scroll', handleScroll, { passive: true });
    
    return () => {
      window.removeEventListener('scroll', handleScroll);
      document.removeEventListener('scroll', handleScroll);
    };
  }, []);

  useEffect(() => {
    // Fetch PDF URL and current game jam from API
    const fetchData = async () => {
      try {
        const apiUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:3001/api';
        
        // Fetch PDF URL
        const pdfResponse = await fetch(`${apiUrl}/rules/pdf-url`);
        const pdfData = await pdfResponse.json();
        if (pdfData.pdfUrl) {
          setPdfUrl(pdfData.pdfUrl);
        }

        // Fetch current game jam data
        const { gameJamApi } = await import('../../utils/api');
        const gameJam = await gameJamApi.getCurrent();
        setCurrentGameJam(gameJam);

        // Check if event has ended
        if (gameJam) {
          const now = new Date();
          const startDate = new Date(gameJam.start_date);
          const endDate = new Date(gameJam.end_date);
          const regStart = gameJam.registration_start_date ? new Date(gameJam.registration_start_date) : null;
          const regEnd = gameJam.registration_end_date ? new Date(gameJam.registration_end_date) : null;
          
          setHasEventStarted(now >= startDate);
          setHasEventEnded(now > endDate);
          setRegistrationOpen(regStart && now >= regStart);
          setRegistrationClosed(regEnd && now > regEnd);
          setNoActiveJam(false);
        } else {
          // No active game jam found
          setNoActiveJam(true);
        }
      } catch (error) {
        // Keep default values on error
      }
    };
    
    fetchData();
  }, []);

  return (
    <div className="min-h-screen">
      <Background
        imageUrl={bannerImage}
        fallbackContent={
          <div className="text-gray-500 text-center">
            <p>Não foi possível carregar a imagem de fundo</p>
          </div>
        }
      />
      
      <div className="relative z-10 py-8 px-4">
        <div className="max-w-4xl mx-auto">
          {/* Ice effect container - WinterJam themed */}
          <div className="bg-gradient-to-br from-blue-50/80 via-cyan-50/70 to-blue-100/80 backdrop-blur-xl rounded-2xl shadow-2xl border-2 border-cyan-200/60 p-6 md:p-8"
               style={{
                 boxShadow: '0 8px 32px rgba(59, 130, 246, 0.15), inset 0 2px 4px rgba(255, 255, 255, 0.8), 0 0 40px rgba(59, 130, 246, 0.1)'
               }}>
            {/* Compact Header */}
            <div className="mb-8">
              <div className="flex flex-col gap-4 pb-6 border-b-2 border-gray-200">
                {/* Title row with icon */}
                <div className="flex items-start gap-3">
                  <div className="flex items-center justify-center w-12 h-12 md:w-14 md:h-14 bg-gray-900 rounded-xl shadow-md flex-shrink-0">
                    <FileText className="w-6 h-6 md:w-7 md:h-7 text-white" />
                  </div>
                  <div className="flex-1">
                    <h1 className="text-xl md:text-3xl font-bold text-gray-900 leading-tight">
                      Livro de Regras {currentGameJam ? `- ${currentGameJam.name}` : ''}
                    </h1>
                    <p className="text-xs md:text-sm text-gray-600 mt-1">
                      Regras oficiais e diretrizes para participantes
                    </p>
                  </div>
                </div>
            
            {/* Download button - full width on mobile */}
            <a
              href={pdfUrl}
              download
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 md:py-2.5 bg-gray-900 hover:bg-gray-800 text-white font-semibold rounded-lg transition-all duration-300 shadow-md hover:shadow-lg w-full md:w-auto md:self-end"
            >
              <Download className="w-4 h-4" />
              <span>Baixar PDF</span>
            </a>
          </div>
        </div>

        {/* Rules Content */}
        <div className="space-y-8">
          
          {/* Section 1: Código de Conduta */}
          <section className="bg-white rounded-2xl p-8 border-2 border-gray-200 shadow-md">
            <h2 className="text-3xl font-bold text-gray-900 mb-6 flex items-center gap-3">
              <span className="text-gray-500">1.</span> Código de Conduta
            </h2>
            <div className="space-y-4 text-gray-800">
              <p className="text-gray-700 mb-4">
                Todos os participantes da Game Jam devem aderir ao seguinte código de conduta para garantir um ambiente inclusivo, seguro e respeitoso, tanto presencialmente como online:
              </p>
              
              <ol className="list-decimal list-inside space-y-2 text-gray-700 ml-4">
                <li><strong>Respeito Mútuo:</strong> Trate todos com respeito, independentemente da sua origem, género, orientação sexual, etnia, religião ou capacidade. Qualquer forma de assédio ou discriminação não será tolerada.</li>
                <li><strong>Assédio:</strong> Não são aceites comportamentos intimidatórios, perseguição, insultos ou qualquer tipo de assédio, seja pessoalmente, online ou através de outros meios.</li>
                <li><strong>Colaboração:</strong> A Game Jam promove a colaboração entre os participantes. A competição saudável é incentivada, mas é igualmente importante fomentar o espírito de comunidade.</li>
                <li><strong>Segurança:</strong> Em caso de qualquer situação desconfortável ou insegura, comunique-se imediatamente com a organização, presencialmente ou por mensagem privada a um moderador no Discord.</li>
                <li><strong>Respeito aos Outros:</strong> Respeite os outros participantes, mentores, júri e organizadores do evento.</li>
                <li><strong>Conduta Educada:</strong> Mantenha uma conduta educada durante o evento.</li>
                <li><strong>Experiência dos Outros:</strong> Não interfira negativamente na experiência de outros participantes, incluindo o descanso de quem está na sala de dormir.</li>
                <li><strong>Preservação de Materiais:</strong> Não danifique os materiais utilizados no evento.</li>
                <li><strong>Horário e Cronograma:</strong> Siga o horário e cronograma do evento.</li>
                <li><strong>Limpeza e Organização:</strong> Mantenha os locais limpos e organizados.</li>
                <li><strong>Discord:</strong> Não faça spam nem partilhe conteúdo ofensivo. Os moderadores podem apagar mensagens e silenciar ou remover utilizadores.</li>
                <li><strong>Itens proibidos:</strong> É estritamente proibido trazer, consumir ou expor durante o evento qualquer tipo de bebida alcoólica ou substâncias ilegais.</li>
                <li><strong>Equipamento/Utensílios:</strong> A responsabilidade pelo equipamento utilizado (ex.: monitor, rato, computador, mesas digitais, extensões, prato, talheres, micro-ondas, etc.), sejam estes da organização, propriedade do IPMAIA ou propriedade do participante, é da inteira responsabilidade do próprio utilizador. A organização não se responsabiliza por quaisquer danos ou perdas de equipamento. Caso algum material pertencente à organização ou ao IPMAIA seja danificado, poderá ser solicitada ao utilizador uma compensação pelos danos causados.</li>
              </ol>

              <div className="bg-red-50 border-l-4 border-red-500 p-4 mt-4">
                <p className="font-semibold text-red-800">
                  ⚠️ O incumprimento deste código de conduta pode levar a um aviso, à saída do espaço ou do servidor de Discord, ou à desqualificação da equipa, por decisão da organização.
                </p>
              </div>
            </div>
          </section>

          {/* Section 2: Regulamento Interno */}
          <section className="bg-yellow-50 rounded-2xl p-8 border-2 border-yellow-200 shadow-md">
            <h2 className="text-3xl font-bold text-gray-900 mb-6 flex items-center gap-3">
              <span className="text-gray-500">2.</span> Regulamento Interno
            </h2>
            <div className="space-y-4 text-gray-800">
              <p className="text-gray-700 mb-4">
                São deveres do estudante:
              </p>
              <ol className="list-decimal list-inside space-y-3 text-gray-700 ml-4">
                <li>Participar com empenho para atingir o aproveitamento mais elevado, sem afetar adversamente o rendimento dos colegas, a nível individual ou coletivo.</li>
                <li>Conservar todo o património em que têm lugar as atividades ou iniciativas da responsabilidade da Maiêutica/IES, bem como o património que lhes serve de apoio.</li>
                <li>Colaborar em iniciativas de natureza científica, cultural e desportiva, ou outras, que possam contribuir simultaneamente para a sua realização pessoal e prestígio da Maiêutica/IES.</li>
                <li>Respeitar e fazer-se respeitar no relacionamento com toda a comunidade académica.</li>
                <li>Proceder ao imediato pagamento de todo o prejuízo causado na instituição e nunca usar, colaborar no uso, ou incentivar a utilização do nome da Maiêutica/IES em qualquer atividade económica, sem que, para tanto, esteja expressamente autorizado pelo Conselho de Administração da Maiêutica - Cooperativa de Ensino Superior, C.R.L.</li>
                <li>Proteger a sua saúde, assim como a da Comunidade Escolar, não se permitindo fazer uso de qualquer substância proibida por lei, ou o consumo de quaquer tipo de bebidas alcoólicas. Os mesmos serão confiscados se utilizados ou expostos durante o evento.</li>
                <li>Abster-se de, pessoalmente ou em grupo, praticar atividades que sejam, por força da lei, de estatuto ou de regulamento, da exclusiva competência da Maiêutica, das IES ou das Associações de Estudantes.</li>
                <li>Abster-se de captar, de forma não autorizada, imagens e som durante os momentos letivos e avaliativos.</li>
                <li>Cumprir as normas e procedimentos estabelecidos, não se fazendo acompanhar, em qualquer atividade de avaliação, por meios de armazenamento de informação (escrita, gravada ou análoga), salvo se tais meios tiverem sido expressamente autorizados pelo professor, nem, durante as avaliações, comunicar ou tentar comunicar com outros colegas em avaliação ou terceiros.</li>
                <li>Respeitar os direitos de autor, não plagiando ou copiando quaisquer obras na realização de trabalhos, obrigando-se sempre a referenciar exaustivamente todas as fontes e, em nenhuma circunstância, assumir a autoria de trabalhos que não tenham, pessoalmente, realizado.</li>
              </ol>
            </div>
          </section>

          {/* Section 3: Política de Inclusão */}
          <section className="bg-blue-50 rounded-2xl p-8 border-2 border-blue-200 shadow-md">
            <h2 className="text-3xl font-bold text-gray-900 mb-6 flex items-center gap-3">
              <span className="text-gray-500">3.</span> Política de Inclusão
            </h2>
            <div className="space-y-4 text-gray-800">
              <p className="text-gray-700 mb-4">
                A Game Jam promove a inclusão e acessibilidade para todos os participantes:
              </p>
              <ol className="list-decimal list-inside space-y-2 text-gray-700 ml-4">
                <li><strong>Ambiente Acessível:</strong> A organização compromete-se a criar um ambiente acessível, incluindo para participantes com necessidades especiais. Estas necessidades devem ser indicadas no formulário de inscrição.</li>
                <li><strong>Diversidade de Participantes:</strong> Encorajamos a participação de indivíduos de todas as esferas, promovendo diversidade de ideias e capacidades.</li>
                <li><strong>Conteúdos Inapropriados:</strong> Jogos com conteúdo ofensivo, discriminatório ou inapropriado serão desqualificados.</li>
              </ol>
            </div>
          </section>

          {/* Section 4: Diretrizes para a Criação de Jogos */}
          <section className="bg-white rounded-2xl p-8 border-2 border-gray-200 shadow-md">
            <h2 className="text-3xl font-bold text-gray-900 mb-6 flex items-center gap-3">
              <span className="text-gray-500">4.</span> Diretrizes para a Criação de Jogos
            </h2>
            <div className="space-y-6 text-gray-800">
              
              {/* Regras da Jam */}
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Regras da Jam</h3>
                <ol className="list-decimal list-inside space-y-2 ml-4 text-gray-700">
                  <li><strong>Duração:</strong> A criação do jogo deve ocorrer em 45 horas (de sexta-feira, 8 de janeiro, às 18 h, até domingo, 10 de janeiro de 2027, às 15 h).</li>
                  <li><strong>Participação em Equipa:</strong> Equipas de 2 até 4 pessoas. São permitidas equipas com elementos presenciais e online.</li>
                  <li><strong>Tema:</strong> O tema é revelado na abertura e o jogo deve relacionar-se com ele.</li>
                </ol>
              </div>

              {/* Ferramentas e Ativos */}
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Ferramentas e Ativos</h3>
                <ol className="list-decimal list-inside space-y-2 ml-4 text-gray-700">
                  <li><strong>Ferramentas:</strong> Pode usar qualquer ferramenta, motor, biblioteca ou código-base genérico pré-existente.</li>
                  <li><strong>Ativos de Terceiros:</strong> São permitidos ativos de arte, música ou áudio, pagos ou gratuitos, desde que indicados nos créditos do jogo. A quantidade de ativos pagos influenciará a pontuação final.</li>
                  <li><strong>Direitos:</strong> Utilize apenas ativos sobre os quais detém direitos legais (domínio público, licenciados ou criados por si).</li>
                </ol>
              </div>

              {/* Regras da Competição */}
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Regras da Competição</h3>
                <ol className="list-decimal list-inside space-y-2 ml-4 text-gray-700">
                  <li><strong>Duração:</strong> O jogo deve ser criado do zero durante as 45 horas. Não é permitido trazer um jogo já começado.</li>
                  <li><strong>Ficheiros:</strong> A submissão deve incluir uma build jogável do jogo.</li>
                  <li><strong>Código Fonte:</strong> O código fonte ou os ficheiros do projeto devem ser incluídos com o jogo.</li>
                </ol>
              </div>

              {/* Diretrizes do Código Fonte */}
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Diretrizes do Código Fonte</h3>
                <ol className="list-decimal list-inside space-y-2 ml-4 text-gray-700">
                  <li>Partilhar o código fonte contribui para a aprendizagem da comunidade.</li>
                  <li>Para ferramentas sem &apos;código&apos; (como GameMaker), o ficheiro do projeto e o &apos;código fonte&apos;.</li>
                  <li>Certifique-se de que todas as bibliotecas ou ferramentas de terceiros utilizadas estão acessíveis publicamente.</li>
                </ol>
              </div>
            </div>
          </section>

          {/* Section 5: Regras de Participação */}
          <section className="bg-purple-50 rounded-2xl p-8 border-2 border-purple-200 shadow-md">
            <h2 className="text-3xl font-bold text-gray-900 mb-6 flex items-center gap-3">
              <span className="text-gray-500">5.</span> Regras de Participação
            </h2>
            <div className="space-y-6 text-gray-800">
              
              {/* Submissão */}
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Submissão</h3>
                <ol className="list-decimal list-inside space-y-2 ml-4 text-gray-700">
                  <li>Os projetos devem ser submetidos na página da jam no Itch.io até domingo às 15 h e o link partilhado no <a href="https://discord.gg/X97GAg7F6E" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 underline">Discord</a>. A submissão inclui uma build jogável, o código fonte ou os ficheiros do projeto e os créditos dos ativos de terceiros.</li>
                </ol>
              </div>

              {/* Correções de Erros */}
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Correções de Erros</h3>
                <ol className="list-decimal list-inside space-y-2 ml-4 text-gray-700">
                  <li>Não são permitidas correções de erros ou adição de funcionalidades após a submissão.</li>
                </ol>
              </div>

              {/* Direitos */}
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Direitos</h3>
                <ol className="list-decimal list-inside space-y-2 ml-4 text-gray-700">
                  <li>O jogo é propriedade do criador. A organização pode usá-lo para divulgação do evento.</li>
                </ol>
              </div>

              {/* Imagem e Dados Pessoais */}
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Imagem e Dados Pessoais</h3>
                <ol className="list-decimal list-inside space-y-2 ml-4 text-gray-700">
                  <li>O evento é fotografado e filmado para divulgação. Na inscrição, cada equipa indica se autoriza o uso da sua imagem.</li>
                  <li>Os dados da inscrição são usados apenas para a organização do evento e não são partilhados com terceiros.</li>
                </ol>
              </div>

              {/* Entrada Livre */}
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Entrada Livre</h3>
                <ol className="list-decimal list-inside space-y-2 ml-4 text-gray-700">
                  <li>A game jam será no formato online/presencial e será dirigida através do servidor de Discord da game jam, onde todos os participantes devem estar.</li>
                  <li>Local: IPMAIA, Av. Carlos de Oliveira Campos, 4475-690 Maia. Contacto: <a href="mailto:gamejam.at.ipmaia@gmail.com" className="text-blue-600 hover:text-blue-800 underline">gamejam.at.ipmaia@gmail.com</a>.</li>
                  <li>Os lugares presenciais são limitados a cerca de 30 e atribuídos por ordem de inscrição.</li>
                  <li>A organização não forma equipas. Quem ainda não tem equipa pode procurá-la no canal próprio do Discord e inscrever-se depois com a equipa formada.</li>
                  <li>As inscrições fecham a 2 de janeiro de 2027 ou quando se esgotarem os lugares.</li>
                </ol>
              </div>

              {/* Participação Presencial */}
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Participação Presencial</h3>
                <ol className="list-decimal list-inside space-y-2 ml-4 text-gray-700">
                  <li><strong>Check-in:</strong> Na sexta-feira, a partir das 16h. Cada participante recebe um crachá, que deve usar durante todo o evento.</li>
                  <li><strong>Entradas e Saídas:</strong> É possível sair e voltar, mas cada entrada e saída é registada junto da organização.</li>
                  <li><strong>Sala de Dormir:</strong> Existe uma sala reservada para dormir, separada das salas de trabalho, onde se mantém silêncio e as luzes apagadas.</li>
                  <li><strong>Refeições:</strong> São oferecidos o jantar de sexta-feira e o almoço e jantar de sábado, a pedido no formulário de inscrição, além de snacks e café. As restantes refeições ficam a cargo de cada participante; existe bar na universidade e supermercados próximos.</li>
                  <li><strong>Mentoria e Ofertas:</strong> A mentoria e as ofertas distribuídas ao longo da jam são exclusivas para participantes presenciais.</li>
                  <li><strong>Pertences:</strong> Cada participante é responsável pelos seus pertences. A organização não se responsabiliza por perdas ou danos em equipamento pessoal.</li>
                  <li><strong>O Que Trazer:</strong> Portátil e carregador, periféricos, saco-cama ou colchão, almofada, produtos de higiene e cartão de estudante ou documento de identificação.</li>
                </ol>
              </div>

              {/* Participação Online */}
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Participação Online</h3>
                <ol className="list-decimal list-inside space-y-2 ml-4 text-gray-700">
                  <li>Os anúncios, a revelação do tema e as alterações de horário são publicados no Discord. A abertura e a entrega de prémios são transmitidas em direto.</li>
                  <li>Dúvidas e problemas técnicos são colocados no canal de ajuda do Discord.</li>
                  <li>As equipas online têm os mesmos prazos, regras e critérios de avaliação. Todas as horas indicadas são em hora de Portugal continental.</li>
                </ol>
              </div>

              {/* Comunicação e Organização */}
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Comunicação e Organização</h3>
                <ol className="list-decimal list-inside space-y-2 ml-4 text-gray-700">
                  <li>A organização e comunicação do evento serão feitas, sem falta, através do servidor de <a href="https://discord.gg/X97GAg7F6E" target="_blank" rel="noopener noreferrer" className="text-blue-600 hover:text-blue-800 underline">Discord</a> da game jam, não deixando de parte a possibilidade de também serem feitas de forma presencial.</li>
                  <li>As regras do sorteio de jogos serão divulgadas no Discord oficial da game jam.</li>
                </ol>
              </div>

              {/* Confirmação de Refeições */}
              <div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Confirmação de Refeições</h3>
                <ol className="list-decimal list-inside space-y-2 ml-4 text-gray-700">
                  <li>Os participantes que confirmarem a sua presença em refeições organizadas pela Game Jam (ex: jantar de sexta-feira) e não comparecerem, ficam obrigados ao pagamento do custo da mesma, no valor de 1,50 € (um euro e cinquenta cêntimos).</li>
                </ol>
              </div>
              
              <div className="bg-red-50 border-l-4 border-red-500 p-4 mt-4">
                <p className="font-semibold text-red-800">
                  ⚠️ Importante: Submissões após o prazo não serão aceites. Guardem tempo para upload e testes!
                </p>
              </div>
            </div>
          </section>

          {/* Section 6: Critérios de Avaliação */}
          <section className="bg-orange-50 rounded-2xl p-8 border-2 border-orange-200 shadow-md">
            <h2 className="text-3xl font-bold text-gray-900 mb-6 flex items-center gap-3">
              <span className="text-gray-500">6.</span> Critérios de Avaliação
            </h2>
            <div className="space-y-4 text-gray-800">
              <p className="text-gray-700 mb-4">
                Os jogos serão avaliados pelos seguintes critérios, cada um valendo até 20 pontos:
              </p>
              <div className="bg-gray-100 rounded-lg p-1 border-2 border-gray-300 shadow-sm">
                <div className="grid grid-cols-2 gap-1 h-auto">
                  <div className="bg-blue-50 flex flex-col items-center justify-center text-center p-2 min-h-[120px]">
                    <div className="w-6 h-6 bg-blue-100 rounded-full flex items-center justify-center mb-1">
                      <span className="text-blue-600 font-bold text-sm">🎯</span>
                    </div>
                    <strong className="text-gray-900 text-xs leading-tight">Relação/Cumprimento do Tema</strong>
                    <span className="text-gray-600 text-xs">(0–20 pontos)</span>
                  </div>
                  <div className="bg-green-50 flex flex-col items-center justify-center text-center p-2 min-h-[120px]">
                    <div className="w-6 h-6 bg-green-100 rounded-full flex items-center justify-center mb-1">
                      <span className="text-green-600 font-bold text-sm">💡</span>
                    </div>
                    <strong className="text-gray-900 text-xs leading-tight">Criatividade/USP</strong>
                    <span className="text-gray-600 text-xs">(0–20 pontos)</span>
                  </div>
                  <div className="bg-purple-50 flex flex-col items-center justify-center text-center p-2 min-h-[120px]">
                    <div className="w-6 h-6 bg-purple-100 rounded-full flex items-center justify-center mb-1">
                      <span className="text-purple-600 font-bold text-sm">🎮</span>
                    </div>
                    <strong className="text-gray-900 text-xs leading-tight">Qualidade (diversão)</strong>
                    <span className="text-gray-600 text-xs">(0–20 pontos)</span>
                  </div>
                  <div className="bg-red-50 flex flex-col items-center justify-center text-center p-2 min-h-[120px]">
                    <div className="w-6 h-6 bg-red-100 rounded-full flex items-center justify-center mb-1">
                      <span className="text-red-600 font-bold text-sm">📋</span>
                    </div>
                    <strong className="text-gray-900 text-xs leading-tight">Cumprimento/Quebra das Regras</strong>
                    <span className="text-gray-600 text-xs">(0–20 pontos)</span>
                  </div>
                  <div className="bg-yellow-50 col-span-2 flex flex-col items-center justify-center text-center p-2 min-h-[120px]">
                    <div className="w-6 h-6 bg-yellow-100 rounded-full flex items-center justify-center mb-1">
                      <span className="text-yellow-600 font-bold text-sm">🎨</span>
                    </div>
                    <strong className="text-gray-900 text-xs leading-tight">Apresentação Visual/Estética e Quantidade de Ativos Usados</strong>
                    <span className="text-gray-600 text-xs">(0–20 pontos)</span>
                  </div>
                </div>
              </div>
              <p className="text-gray-700 font-semibold">A decisão do júri é final.</p>
            </div>
          </section>

          {/* Section 7: Schedule */}
          <section className="bg-blue-50 rounded-2xl p-8 border-2 border-blue-200 shadow-md">
            <h2 className="text-3xl font-bold text-gray-900 mb-6 flex items-center gap-3">
              <span className="text-gray-500">7.</span> Horário do Evento
            </h2>
            <div className="space-y-6 text-gray-800">
              {currentGameJam ? (
                <>
                  <p className="text-gray-700 mb-4">
                    Cronograma do evento ({new Date(currentGameJam.start_date).toLocaleDateString('pt-PT', { day: 'numeric', month: 'numeric' })} - {new Date(currentGameJam.end_date).toLocaleDateString('pt-PT', { day: 'numeric', month: 'numeric' })})
                  </p>
                  
                  {/* Day 1 - Start */}
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      📅 {new Date(currentGameJam.start_date).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', weekday: 'long' })}
                    </h3>
                    <div className="space-y-2 ml-4">
                      {/* Reception */}
                      {currentGameJam.reception_datetime && (
                        <div className="flex items-start gap-3">
                          <span className="font-mono text-gray-700 font-semibold min-w-[80px]">
                            {new Date(currentGameJam.reception_datetime).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <div>
                            <strong>Receção</strong>
                            <p className="text-sm text-gray-600">Check-in dos participantes</p>
                          </div>
                        </div>
                      )}
                      
                      {/* Theme Announcement */}
                      {currentGameJam.theme_announcement_datetime ? (
                        <div className="flex items-start gap-3">
                          <span className="font-mono text-gray-700 font-semibold min-w-[80px]">
                            {new Date(currentGameJam.theme_announcement_datetime).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <div>
                            <strong>Anúncio do Tema</strong>
                            <p className="text-sm text-gray-600">Revelação do tema da jam</p>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start gap-3">
                          <span className="font-mono text-gray-700 font-semibold min-w-[80px]">
                            {new Date(new Date(currentGameJam.start_date).getTime() + 15*60000).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <div>
                            <strong>Anúncio do Tema</strong>
                            <p className="text-sm text-gray-600">Revelação do tema da jam</p>
                          </div>
                        </div>
                      )}
                      
                      {/* Jam Start */}
                      <div className="flex items-start gap-3 bg-green-100 border-l-4 border-green-500 pl-3 py-2 -ml-4">
                        <span className="font-mono text-green-700 font-bold min-w-[80px]">
                          {new Date(currentGameJam.start_date).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        <div>
                          <strong className="text-green-700">🚀 INÍCIO DA JAM!</strong>
                          <p className="text-sm text-green-600">Começa a contagem das 45 horas</p>
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Day 2 - Middle day(s) if applicable */}
                  {(() => {
                    const start = new Date(currentGameJam.start_date);
                    const end = new Date(currentGameJam.end_date);
                    const daysDiff = Math.floor((end - start) / (1000 * 60 * 60 * 24));
                    
                    if (daysDiff >= 2) {
                      const middleDay = new Date(start.getTime() + (1000 * 60 * 60 * 24));
                      return (
                        <div>
                          <h3 className="text-xl font-semibold text-gray-900 mb-3 flex items-center gap-2">
                            📅 {middleDay.toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', weekday: 'long' })}
                          </h3>
                          <div className="space-y-2 ml-4">
                            <div className="flex items-start gap-3">
                              <span className="font-mono text-gray-700 font-semibold min-w-[80px]">Todo o dia</span>
                              <div>
                                <strong>Desenvolvimento Contínuo</strong>
                                <p className="text-sm text-gray-600">Dia completo de criação</p>
                              </div>
                            </div>
                          </div>
                        </div>
                      );
                    }
                    return null;
                  })()}

                  {/* Day 3 - End */}
                  <div>
                    <h3 className="text-xl font-semibold text-gray-900 mb-3 flex items-center gap-2">
                      📅 {new Date(currentGameJam.end_date).toLocaleDateString('pt-PT', { day: 'numeric', month: 'long', weekday: 'long' })}
                    </h3>
                    <div className="space-y-2 ml-4">
                      {/* Jam End */}
                      <div className="flex items-start gap-3 bg-red-100 border-l-4 border-red-500 pl-3 py-2 -ml-4">
                        <span className="font-mono text-red-700 font-bold min-w-[80px]">
                          {new Date(currentGameJam.end_date).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}
                        </span>
                        <div>
                          <strong className="text-red-700">⏰ FIM DA JAM!</strong>
                          <p className="text-sm text-red-600">Submissão obrigatória dos projetos</p>
                        </div>
                      </div>
                      
                      {/* Project Evaluation */}
                      {currentGameJam.evaluation_datetime ? (
                        <div className="flex items-start gap-3">
                          <span className="font-mono text-gray-700 font-semibold min-w-[80px]">
                            {new Date(currentGameJam.evaluation_datetime).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <div>
                            <strong>📊 Avaliação dos Projetos</strong>
                            <p className="text-sm text-gray-600">Júri avalia os jogos submetidos</p>
                          </div>
                        </div>
                      ) : currentGameJam.awards_ceremony_datetime && (
                        <div className="flex items-start gap-3">
                          <span className="font-mono text-gray-700 font-semibold min-w-[80px]">
                            {new Date(new Date(currentGameJam.awards_ceremony_datetime).getTime() - 30*60000).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <div>
                            <strong>📊 Avaliação dos Projetos</strong>
                            <p className="text-sm text-gray-600">Júri avalia os jogos submetidos</p>
                          </div>
                        </div>
                      )}
                      
                      {/* Awards Ceremony */}
                      {currentGameJam.awards_ceremony_datetime ? (
                        <div className="flex items-start gap-3">
                          <span className="font-mono text-gray-700 font-semibold min-w-[80px]">
                            {new Date(currentGameJam.awards_ceremony_datetime).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <div>
                            <strong>🏆 Cerimónia de Entrega de Prémios</strong>
                            <p className="text-sm text-gray-600">Anúncio dos vencedores e entrega de prémios</p>
                          </div>
                        </div>
                      ) : (
                        <div className="flex items-start gap-3">
                          <span className="font-mono text-gray-700 font-semibold min-w-[80px]">
                            {new Date(new Date(currentGameJam.end_date).getTime() + 90*60000).toLocaleTimeString('pt-PT', { hour: '2-digit', minute: '2-digit' })}
                          </span>
                          <div>
                            <strong>🏆 Cerimónia de Entrega de Prémios</strong>
                            <p className="text-sm text-gray-600">Anúncio dos vencedores e entrega de prémios</p>
                          </div>
                        </div>
                      )}
                    </div>
                  </div>
                </>
              ) : (
                <p className="text-gray-600 text-center">A carregar horário...</p>
              )}

              <div className="bg-blue-100 border-l-4 border-blue-500 p-4 mt-6">
                <p className="text-blue-800">
                  <strong>ℹ️ Nota:</strong> O horário pode sofrer pequenas alterações. 
                  Atualizações serão comunicadas aos participantes.
                </p>
              </div>
            </div>
          </section>

        </div>

        {/* Footer CTA */}
        <div className="mt-12 text-center bg-gray-100 border-2 border-gray-300 rounded-2xl p-8">
          <h3 className="text-2xl font-bold text-gray-900 mb-3">
            Pronto para Participar?
          </h3>
          <p className="text-gray-700 mb-6">
            Inscreve-te agora e faz parte da {currentGameJam ? currentGameJam.name : 'WinterJam'}!
          </p>
          <div className="flex flex-col sm:flex-row gap-4 justify-center items-center">
            {noActiveJam ? (
              <a
                href={latestArchiveUrl}
                className="inline-flex items-center gap-2 px-8 py-4 bg-gray-900 text-white font-bold rounded-xl hover:bg-gray-800 transition-all duration-300 shadow-lg hover:scale-105"
              >
                📁 Ver Arquivo do Último Evento
              </a>
            ) : registrationClosed || hasEventEnded ? (
              <span className="inline-flex items-center gap-2 px-8 py-4 bg-gray-500 text-white font-bold rounded-xl cursor-not-allowed">
                ✍️ Inscrições Encerradas
              </span>
            ) : registrationOpen ? (
              <a
                href={
                  hasEventStarted
                    ? frontPageSettings.button_during_event_url || "/rules"
                    : frontPageSettings.button_before_start_url || "/enlist-now"
                }
                className="inline-flex items-center gap-2 px-8 py-4 bg-gray-900 text-white font-bold rounded-xl hover:bg-gray-800 transition-all duration-300 shadow-lg hover:scale-105"
              >
                ✍️ {
                  hasEventStarted
                    ? `Evento em Progresso - ${frontPageSettings.button_during_event_text || "Ver Regras"}`
                    : frontPageSettings.button_before_start_text || "Inscrever-me Agora"
                }
              </a>
            ) : (
              <span className="inline-flex items-center gap-2 px-8 py-4 bg-gray-400 text-white font-bold rounded-xl cursor-not-allowed">
                ✍️ Em Breve
              </span>
            )}
            <a
              href="/contact"
              className="inline-flex items-center gap-2 px-8 py-4 bg-white text-gray-900 font-semibold rounded-xl hover:bg-gray-50 transition-all duration-300 border-2 border-gray-300"
            >
              ✉️ Contactar Organização
            </a>
          </div>
        </div>
          </div>
        </div>
      </div>
    </div>
  );
}