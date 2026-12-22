import React from 'react';
import {Card, Heading, Stack, Text} from '@sanity/ui';

const tools = [
  ['Google Analytics', 'https://analytics.google.com/analytics/web/#/a421617264p571089922/reports/intelligenthome', 'Tráfico, eventos e informes en tiempo real.'],
  ['Google Tag Manager', 'https://tagmanager.google.com/#/container/accounts/6438479110/containers/328198843/workspaces/3', 'Etiquetas y versiones del contenedor de VIRX.'],
  ['Google Search Console', 'https://search.google.com/search-console?resource_id=sc-domain%3Avirx.com.ar', 'Indexación, sitemap y resultados de búsqueda.'],
  ['Administrador de eventos de Meta', 'https://business.facebook.com/events_manager2/list/pixel/1480280406928147', 'Recepción y diagnóstico de eventos del Pixel.'],
  ['Google Ads', 'https://ads.google.com/', 'Acceso a la cuenta de publicidad.'],
];

export default function MarketingLinks() {
  return <Card padding={[4, 5]} style={{height: '100%', overflow: 'auto'}}>
    <Stack space={5}>
      <Heading>Herramientas de marketing</Heading>
      <Text muted>Ingresá con la cuenta de VIRX que tenga permisos en cada plataforma.</Text>
      {tools.map(([label, href, detail]) => <Card key={label} padding={4} border radius={2}>
        <Stack space={3}>
          <Text weight="semibold"><a href={href} target="_blank" rel="noreferrer">{label} ↗</a></Text>
          <Text size={1} muted>{detail}</Text>
        </Stack>
      </Card>)}
    </Stack>
  </Card>;
}
