import React, { useState, useCallback } from 'react';
import { ScrollView, Dimensions, View } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { getVentes } from '../../services/api';
import { VictoryBar, VictoryChart, VictoryAxis, VictoryPie, VictoryLabel } from 'victory-native';

import { VStack } from '@/components/ui/vstack';
import { HStack } from '@/components/ui/hstack';
import { Heading } from '@/components/ui/heading';
import { Text } from '@/components/ui/text';
import { Center } from '@/components/ui/center';
import { Spinner } from '@/components/ui/spinner';
import { useTheme } from '@/constants/ThemeContext';

const { width: screenWidth } = Dimensions.get('window');

const BAR_COLORS = ['#f472b6', '#ec4899', '#fb7185'];
const BAR_COLORS_ACTIVE = ['#f9a8d4', '#f472b6', '#fda4af'];
const PIE_COLORS = ['#f472b6', '#ec4899', '#be185d'];

type DataPoint = { design: string; prix: number; quantite: number };

export default function ChartsScreen() {
  const { colors, isDark } = useTheme();
  const c = colors;
  const [data, setData] = useState<DataPoint[]>([]);
  const [loading, setLoading] = useState(true);
  const [activeBarIndex, setActiveBarIndex] = useState<number | null>(null);
  const [activePieIndex, setActivePieIndex] = useState<number | null>(null);

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await getVentes();
      setData(res.map((a: any) => ({ ...a, prix: Number(a.prix), quantite: Number(a.quantite) })));
    } catch (error) {
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { loadData(); }, []));

  if (loading) {
    return (
      <Center style={{ flex: 1, backgroundColor: c.bg }}>
        <Spinner size="large" color="$primary500" />
      </Center>
    );
  }

  if (data.length === 0) {
    return (
      <Center style={{ flex: 1, backgroundColor: c.bg, padding: 24 }}>
        <Text style={{ color: c.textDim, textAlign: 'center', fontSize: 16 }}>
          Aucune donnée pour générer les graphiques.
        </Text>
      </Center>
    );
  }

  // montant = prix * quantite
  const montants = data.map(d => d.prix * d.quantite);
  const totalMontant = montants.reduce((a, b) => a + b, 0);
  const minMontant = Math.min(...montants);
  const maxMontant = Math.max(...montants);

  const barChartData = [
    { x: 'Total', y: totalMontant },
    { x: 'Min', y: minMontant },
    { x: 'Max', y: maxMontant },
  ];

  const reste = totalMontant - minMontant - maxMontant;
  const pieChartData = [
    { x: 'Minimum', y: minMontant },
    { x: 'Maximum', y: maxMontant },
    { x: 'Reste', y: reste > 0 ? reste : 0 },
  ];

  const pieLegend = [
    { label: 'Montant Min', value: `${minMontant.toFixed(0)} AR`, color: PIE_COLORS[0] },
    { label: 'Montant Max', value: `${maxMontant.toFixed(0)} AR`, color: PIE_COLORS[1] },
    { label: 'Reste', value: `${(reste > 0 ? reste : 0).toFixed(0)} AR`, color: PIE_COLORS[2] },
    { label: 'Total', value: `${totalMontant.toFixed(0)} AR`, color: 'transparent' },
  ];

  const chartWidth = screenWidth - 48;
  const activeBarItem = activeBarIndex !== null ? barChartData[activeBarIndex] : null;
  const activePieItem = activePieIndex !== null ? pieChartData[activePieIndex] : null;
  const chipBg = isDark ? '#2d1520' : '#fce4ec';

  return (
    <ScrollView style={{ flex: 1, backgroundColor: c.bg }}>
      <VStack space="lg" style={{ padding: 16, paddingTop: 20, paddingBottom: 40 }}>
        <Heading size="2xl" style={{ color: c.textBright, marginBottom: 4 }}>
          Visualiser les stats
        </Heading>
        <Text size="sm" style={{ color: c.textDim, marginBottom: 8 }}>
          Analyse des montants de vos produits (prix × quantité)
        </Text>


        {/* Bar Chart Card */}
        {/* <View style={{ backgroundColor: c.cardBg, borderRadius: 24, borderWidth: 1, borderColor: c.border, padding: 16, paddingBottom: 12 }}>
          <Text size="xs" style={{ color: c.textDim, fontWeight: '700', letterSpacing: 1.5, marginBottom: 4 }}>HISTOGRAMME</Text>
          <Heading size="lg" style={{ color: c.textBright, marginBottom: 8 }}>Montants Total / Min / Max</Heading>

          {activeBarItem && (
            <View style={{
              backgroundColor: chipBg, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 8,
              marginBottom: 8, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 8,
            }}>
              <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: BAR_COLORS_ACTIVE[activeBarIndex!] }} />
              <Text style={{ color: c.textBright, fontWeight: '700', fontSize: 14 }}>
                {activeBarItem.x} : {activeBarItem.y.toFixed(0)} AR
              </Text>
            </View>
          )}

          <VictoryChart width={chartWidth - 8} height={260} domainPadding={{ x: 30 }}
            padding={{ top: 20, bottom: 50, left: 55, right: 20 }}>
            <VictoryAxis style={{
              axis: { stroke: c.border },
              tickLabels: { fill: c.textDim, fontSize: 12, fontWeight: '600' },
              grid: { stroke: 'transparent' },
            }} />
            <VictoryAxis dependentAxis tickFormat={(t) => `${Math.round(t)}`} style={{
              axis: { stroke: c.border },
              tickLabels: { fill: c.textDim, fontSize: 11 },
              grid: { stroke: isDark ? '#2d1520' : '#fce4ec', strokeDasharray: '4,4' },
            }} />
            <VictoryBar
              data={barChartData}
              cornerRadius={{ top: 6 }}
              style={{
                data: {
                  fill: ({ index }: any) => index === activeBarIndex ? BAR_COLORS_ACTIVE[index] : BAR_COLORS[index],
                  opacity: ({ index }: any) => (activeBarIndex === null || index === activeBarIndex) ? 1 : 0.35,
                },
              }}
              animate={{ duration: 400, onLoad: { duration: 400 } }}
              events={[{
                target: 'data',
                eventHandlers: {
                  onPressIn: (_: any, { index }: any) => {
                    setActiveBarIndex(index === activeBarIndex ? null : index);
                    return [];
                  },
                },
              }]}
              labels={({ datum }) => `${datum.y.toFixed(0)}`}
              labelComponent={
                <VictoryLabel
                  style={{
                    fill: ({ index }: any) => index === activeBarIndex ? c.textBright : c.textDim,
                    fontSize: ({ index }: any) => index === activeBarIndex ? 13 : 10,
                    fontWeight: ({ index }: any) => index === activeBarIndex ? '800' : '400',
                  }}
                  dy={-8}
                />
              }
            />
          </VictoryChart>
          <Text size="xs" style={{ color: isDark ? '#6b3a50' : '#c4899e', textAlign: 'center', marginTop: -4, marginBottom: 4 }}>
            Appuyez sur une barre pour la mettre en surbrillance
          </Text>
        </View> */}

        {/* Pie Chart Card */}
        <View style={{ backgroundColor: c.cardBg, borderRadius: 24, borderWidth: 1, borderColor: c.border, padding: 16, paddingBottom: 20 }}>
          <Text size="xs" style={{ color: c.textDim, fontWeight: '700', letterSpacing: 1.5, marginBottom: 4 }}>CAMEMBERT</Text>
          <Heading size="lg" style={{ color: c.textBright, marginBottom: 0 }}>Répartition des montants</Heading>

          {activePieItem && (
            <View style={{
              backgroundColor: chipBg, borderRadius: 12, paddingHorizontal: 14, paddingVertical: 8,
              marginTop: 10, alignSelf: 'center', flexDirection: 'row', alignItems: 'center', gap: 8,
            }}>
              <View style={{ width: 10, height: 10, borderRadius: 5, backgroundColor: PIE_COLORS[activePieIndex!] }} />
              <Text style={{ color: c.textBright, fontWeight: '700', fontSize: 14 }}>
                {activePieItem.x} : {activePieItem.y.toFixed(0)} AR
              </Text>
              <Text style={{ color: c.textDim, fontSize: 12 }}>
                ({((activePieItem.y / totalMontant) * 100).toFixed(1)}%)
              </Text>
            </View>
          )}

          <Center>
            <VictoryPie
              data={pieChartData}
              width={chartWidth - 16} height={240}
              colorScale={PIE_COLORS}
              innerRadius={60} padAngle={3}
              animate={{ duration: 400 }}
              style={{
                data: {
                  stroke: c.cardBg, strokeWidth: 2,
                  opacity: ({ index }: any) => (activePieIndex === null || index === activePieIndex) ? 1 : 0.3,
                },
              }}
              events={[{
                target: 'data',
                eventHandlers: {
                  onPressIn: (_: any, { index }: any) => {
                    setActivePieIndex(index === activePieIndex ? null : index);
                    return [];
                  },
                },
              }]}
              labels={({ datum }) => `${((datum.y / totalMontant) * 100).toFixed(0)}%`}
              labelComponent={
                <VictoryLabel style={{
                  fill: ({ index }: any) => (activePieIndex === null || index === activePieIndex) ? c.textBright : 'transparent',
                  fontSize: 12, fontWeight: '700',
                }} />
              }
            />
          </Center>

          <VStack space="sm" style={{ marginTop: 4 }}>
            {pieLegend.map((item, i) => {
              const isActive = activePieIndex !== null && i === activePieIndex;
              return (
                <HStack key={item.label} space="sm" style={{
                  alignItems: 'center',
                  backgroundColor: isActive ? chipBg : 'transparent',
                  borderRadius: 10, paddingVertical: 6, paddingHorizontal: 8,
                }}>
                  <View style={{
                    width: 12, height: 12, borderRadius: 6,
                    backgroundColor: item.color,
                    borderWidth: item.color === 'transparent' ? 1 : 0,
                    borderColor: isDark ? '#6b3a50' : '#c4899e',
                  }} />
                  <Text size="sm" style={{ color: isActive ? c.textBright : c.textDim, flex: 1, fontWeight: isActive ? '700' : '400' }}>
                    {item.label}
                  </Text>
                  <Text size="sm" style={{ color: isActive ? c.textBright : c.textDim, fontWeight: '700' }}>
                    {item.value}
                  </Text>
                </HStack>
              );
            })}
          </VStack>
          <Text size="xs" style={{ color: isDark ? '#6b3a50' : '#c4899e', textAlign: 'center', marginTop: 10 }}>
            Appuyez sur un segment pour voir les détails
          </Text>
        </View>

        {/* KPI Row */}
        <View style={{
          backgroundColor: c.cardBg, borderRadius: 20, borderWidth: 1, borderColor: c.border,
          padding: 16, flexDirection: 'row', justifyContent: 'space-around',
        }}>
          {[
            { label: 'Total', value: `${totalMontant.toFixed(0)}`, color: '#f472b6' },
            { label: 'Min', value: `${minMontant.toFixed(0)}`, color: '#ec4899' },
            { label: 'Max', value: `${maxMontant.toFixed(0)}`, color: '#be185d' },
          ].map((kpi, i) => (
            <React.Fragment key={kpi.label}>
              <VStack style={{ alignItems: 'center' }}>
                <Text size="xs" style={{ color: c.textDim, fontWeight: '700', letterSpacing: 1, marginBottom: 4 }}>
                  {kpi.label.toUpperCase()}
                </Text>
                <Text size="lg" style={{ color: kpi.color, fontWeight: '800' }}>{kpi.value}</Text>
              </VStack>
              {i < 2 && <View style={{ width: 1, backgroundColor: c.border, alignSelf: 'stretch' }} />}
            </React.Fragment>
          ))}
        </View>

      </VStack>
    </ScrollView>
  );
}
