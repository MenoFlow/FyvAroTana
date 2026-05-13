import React, { useCallback, useState, useRef } from 'react';
import { RefreshControl, ScrollView, View, Pressable, Modal, KeyboardAvoidingView, Platform, TouchableWithoutFeedback, Keyboard, Dimensions } from 'react-native';
import { useFocusEffect } from 'expo-router';
import { getVentes, deleteVente, addVente, updateVente } from '../../services/api';
import { Edit, Trash2 } from 'lucide-react-native';

import { HStack } from '@/components/ui/hstack';
import { VStack } from '@/components/ui/vstack';
import { Heading } from '@/components/ui/heading';
import { Text } from '@/components/ui/text';
import { Button, ButtonText, ButtonSpinner, ButtonIcon } from '@/components/ui/button';
import { Center } from '@/components/ui/center';
import { Spinner } from '@/components/ui/spinner';
import { AddIcon } from '@/components/ui/icon';
import {
  FormControl,
  FormControlLabel,
  FormControlLabelText,
} from '@/components/ui/form-control';
import { Input, InputField } from '@/components/ui/input';
import { useToast, Toast, ToastTitle, ToastDescription } from '@/components/ui/toast';
import {
  AlertDialog,
  AlertDialogBackdrop,
  AlertDialogContent,
  AlertDialogHeader,
  AlertDialogBody,
  AlertDialogFooter,
} from '@/components/ui/alert-dialog';
import { useTheme } from '@/constants/ThemeContext';

type Vente = {
  numProduit: number;
  design: string;
  prix: string | number;
  quantite: string | number;
};

export default function IndexScreen() {
  const { colors } = useTheme();
  const [data, setData] = useState<Vente[]>([]);
  const [loading, setLoading] = useState(true);
  const toast = useToast();

  const [showAddModal, setShowAddModal] = useState(false);
  const [newDesign, setNewDesign] = useState('');
  const [newPrix, setNewPrix] = useState('');
  const [newQuantite, setNewQuantite] = useState('');
  const [addLoading, setAddLoading] = useState(false);

  const [showEditModal, setShowEditModal] = useState(false);
  const [editId, setEditId] = useState<number | null>(null);
  const [editDesign, setEditDesign] = useState('');
  const [editPrix, setEditPrix] = useState('');
  const [editQuantite, setEditQuantite] = useState('');
  const [editLoading, setEditLoading] = useState(false);

  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deleteTargetId, setDeleteTargetId] = useState<number | null>(null);
  const cancelRef = useRef(null);

  const showToast = (id: string, action: 'success' | 'error' | 'warning', title: string, description: string) => {
    const { height } = Dimensions.get('window');
    toast.show({
      id,
      placement: 'top',
      render: ({ id: tid }) => (
        <Toast nativeID={`toast-${tid}`} action={action} variant="solid" style={{ top: height / 2 - 100, elevation: 10, shadowColor: '#000', shadowOpacity: 0.3, shadowRadius: 10 }}>
          <ToastTitle>{title}</ToastTitle>
          <ToastDescription>{description}</ToastDescription>
        </Toast>
      ),
    });
  };

  const loadData = async () => {
    try {
      setLoading(true);
      const res = await getVentes();
      setData(res);
    } catch (error) {
      console.error(error);
      showToast('load-error', 'error', 'Erreur', 'Impossible de charger les données.');
    } finally {
      setLoading(false);
    }
  };

  useFocusEffect(useCallback(() => { loadData(); }, []));

  const confirmDelete = (id: number) => { setDeleteTargetId(id); setDeleteDialogOpen(true); };

  const handleDeleteConfirmed = async () => {
    if (deleteTargetId === null) return;
    try {
      await deleteVente(deleteTargetId);
      setData(prev => prev.filter(item => item.numProduit !== deleteTargetId));
      showToast('delete-success', 'success', 'Supprimé', 'Produit supprimé avec succès.');
    } catch (e) {
      showToast('delete-error', 'error', 'Erreur', 'Échec de la suppression.');
    } finally {
      setDeleteDialogOpen(false);
      setDeleteTargetId(null);
    }
  };

  const handleAddSave = async () => {
    if (!newDesign.trim() || !newPrix.trim() || !newQuantite.trim()) {
      showToast('add-validation', 'warning', 'Champs requis', 'Veuillez remplir tous les champs.');
      return;
    }
    const prixValue = parseFloat(newPrix);
    const quantiteValue = parseInt(newQuantite);
    if (isNaN(prixValue) || prixValue < 0) {
      showToast('add-prix-error', 'error', 'Erreur', 'Le prix doit être un nombre valide.');
      return;
    }
    if (isNaN(quantiteValue) || quantiteValue < 0) {
      showToast('add-qte-error', 'error', 'Erreur', 'La quantité doit être un entier valide.');
      return;
    }
    try {
      setAddLoading(true);
      await addVente({ design: newDesign, prix: prixValue, quantite: quantiteValue });
      setNewDesign(''); setNewPrix(''); setNewQuantite(''); setShowAddModal(false);
      showToast('add-success', 'success', 'Succès', 'Produit ajouté avec succès.');
      await loadData();
    } catch (e) {
      showToast('add-error', 'error', 'Erreur', "Échec de l'ajout.");
    } finally { setAddLoading(false); }
  };

  const openEditModal = (item: Vente) => {
    setEditId(item.numProduit);
    setEditDesign(item.design);
    setEditPrix(String(item.prix));
    setEditQuantite(String(item.quantite));
    setShowEditModal(true);
  };

  const handleEditSave = async () => {
    if (!editDesign.trim() || !editPrix.trim() || !editQuantite.trim()) {
      showToast('edit-validation', 'warning', 'Champs requis', 'Veuillez remplir tous les champs.');
      return;
    }
    const prixValue = parseFloat(editPrix);
    const quantiteValue = parseInt(editQuantite);
    if (isNaN(prixValue) || prixValue < 0) {
      showToast('edit-prix-error', 'error', 'Erreur', 'Le prix doit être un nombre valide.');
      return;
    }
    if (isNaN(quantiteValue) || quantiteValue < 0) {
      showToast('edit-qte-error', 'error', 'Erreur', 'La quantité doit être un entier valide.');
      return;
    }
    try {
      setEditLoading(true);
      await updateVente(editId!, { design: editDesign, prix: prixValue, quantite: quantiteValue });
      setShowEditModal(false);
      showToast('edit-success', 'success', 'Succès', 'Produit modifié avec succès.');
      await loadData();
    } catch (e) {
      showToast('edit-error', 'error', 'Erreur', 'Échec de la modification.');
    } finally { setEditLoading(false); }
  };

  // Calculate montant = prix * quantite for each item
  const montants = data.map(d => Number(d.prix) * Number(d.quantite));
  const totalMontant = montants.reduce((a, b) => a + b, 0);
  const minMontant = montants.length ? Math.min(...montants) : 0;
  const maxMontant = montants.length ? Math.max(...montants) : 0;

  const c = colors;

  // Reusable modal form
  const renderFormModal = (
    visible: boolean, onClose: () => void, title: string,
    designValue: string, setDesignValue: (v: string) => void,
    prixValue: string, setPrixValue: (v: string) => void,
    quantiteValue: string, setQuantiteValue: (v: string) => void,
    isLoading: boolean, onSave: () => void, buttonLabel: string
  ) => (
    <Modal visible={visible} transparent animationType="fade" onRequestClose={onClose}>
      <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
        <View style={{
          flex: 1, backgroundColor: 'rgba(0,0,0,0.4)',
          justifyContent: 'center', alignItems: 'center', padding: 20,
        }}>
          <KeyboardAvoidingView
            behavior={Platform.OS === 'ios' ? 'padding' : 'height'}
            style={{ width: '100%', maxWidth: 400, justifyContent: 'center' }}
          >
            <TouchableWithoutFeedback onPress={Keyboard.dismiss}>
              <View style={{
                backgroundColor: '#ffffff',
                borderRadius: 24, padding: 24,
                borderWidth: 1, borderColor: c.border,
                shadowColor: '#000', shadowOpacity: 0.15, shadowRadius: 20, shadowOffset: { width: 0, height: 10 },
                elevation: 10,
              }}>
                <Heading size="xl" style={{ color: c.textBright, marginBottom: 20 }}>
                  {title}
                </Heading>
                <VStack space="lg" style={{ width: '100%' }}>
                  <FormControl style={{ width: '100%' }}>
                    <FormControlLabel className="mb-2">
                      <FormControlLabelText style={{ color: c.textDim, fontSize: 11, fontWeight: '700', letterSpacing: 1.5 }}>
                        DÉSIGNATION DU PRODUIT
                      </FormControlLabelText>
                    </FormControlLabel>
                    <Input variant="outline" size="lg" style={{ borderRadius: 16, borderColor: c.border, backgroundColor: c.bg }}>
                      <InputField
                        placeholder="Ex: Téléphone Samsung"
                        placeholderTextColor="#c4899e"
                        value={designValue}
                        onChangeText={setDesignValue}
                        style={{ color: c.textBright, paddingHorizontal: 16, paddingVertical: 12 }}
                      />
                    </Input>
                  </FormControl>
                  <FormControl style={{ width: '100%' }}>
                    <FormControlLabel className="mb-2">
                      <FormControlLabelText style={{ color: c.textDim, fontSize: 11, fontWeight: '700', letterSpacing: 1.5 }}>
                        PRIX UNITAIRE (AR)
                      </FormControlLabelText>
                    </FormControlLabel>
                    <Input variant="outline" size="lg" style={{ borderRadius: 16, borderColor: c.border, backgroundColor: c.bg }}>
                      <InputField
                        placeholder="Ex: 50000"
                        placeholderTextColor="#c4899e"
                        keyboardType="numeric"
                        value={prixValue}
                        onChangeText={setPrixValue}
                        style={{ color: c.textBright, paddingHorizontal: 16, paddingVertical: 12 }}
                      />
                    </Input>
                  </FormControl>
                  <FormControl style={{ width: '100%' }}>
                    <FormControlLabel className="mb-2">
                      <FormControlLabelText style={{ color: c.textDim, fontSize: 11, fontWeight: '700', letterSpacing: 1.5 }}>
                        QUANTITÉ
                      </FormControlLabelText>
                    </FormControlLabel>
                    <Input variant="outline" size="lg" style={{ borderRadius: 16, borderColor: c.border, backgroundColor: c.bg }}>
                      <InputField
                        placeholder="Ex: 10"
                        placeholderTextColor="#c4899e"
                        keyboardType="numeric"
                        value={quantiteValue}
                        onChangeText={setQuantiteValue}
                        style={{ color: c.textBright, paddingHorizontal: 16, paddingVertical: 12 }}
                      />
                    </Input>
                  </FormControl>
                  <HStack space="md" style={{ marginTop: 8 }}>
                    <Button
                      size="lg" variant="outline" action="secondary"
                      onPress={onClose}
                      style={{ borderRadius: 16, flex: 1, borderColor: c.border }}
                    >
                      <ButtonText style={{ color: c.textDim, fontWeight: '700' }}>Annuler</ButtonText>
                    </Button>
                    <Button
                      size="lg" variant="solid" action="primary"
                      isDisabled={isLoading} onPress={onSave}
                      style={{ borderRadius: 16, flex: 1, backgroundColor: '#f472b6' }}
                    >
                      {isLoading ? <ButtonSpinner color="$white" /> : <ButtonText style={{ fontWeight: '700', color: '#fff' }}>{buttonLabel}</ButtonText>}
                    </Button>
                  </HStack>
                </VStack>
              </View>
            </TouchableWithoutFeedback>
          </KeyboardAvoidingView>
        </View>
      </TouchableWithoutFeedback>
    </Modal>
  );

  return (
    <View style={{ flex: 1, backgroundColor: c.bg }}>
      {/* Header */}
      <HStack style={{ paddingHorizontal: 16, paddingTop: 14, paddingBottom: 15, justifyContent: 'space-between', alignItems: 'center' }}>
        <VStack style={{ flex: 1, marginRight: 12 }}>
          <Text style={{ color: c.textBright, fontSize: 22, fontWeight: '800', letterSpacing: 0.3 }}>
            Gestion de Vente
          </Text>
          <Text style={{ color: c.textDim, fontSize: 13, marginTop: 4 }}>
            Consultez vos produits en vente
          </Text>
        </VStack>
        <Button size="md" variant="solid" action="primary" onPress={() => setShowAddModal(true)}
          style={{ borderRadius: 999, paddingHorizontal: 24, backgroundColor: c.accentBg }}>
          <ButtonIcon as={AddIcon} style={{ color: '#fff', marginRight: 4 }} />
          <ButtonText style={{ color: '#fff', fontWeight: '700' }}>Ajouter</ButtonText>
        </Button>
      </HStack>

      {loading && data.length === 0 ? (
        <Center style={{ flex: 1 }}><Spinner size="large" /></Center>
      ) : data.length === 0 ? (
        <Center style={{ flex: 1 }}><Text style={{ color: c.textDim }}>Aucun produit trouvé.</Text></Center>
      ) : (
        <View style={{ flex: 1 }}>
          <ScrollView
            refreshControl={<RefreshControl refreshing={loading} onRefresh={loadData} tintColor={c.textDim} />}
            contentContainerStyle={{ paddingHorizontal: 12, paddingBottom: 16, paddingTop: 4, flexGrow: 1 }}
          >
            <View style={{ borderRadius: 16, overflow: 'hidden', borderWidth: 1, borderColor: c.border, flex: 1 }}>
              {/* Table Header */}
              <View style={{ flexDirection: 'row', backgroundColor: c.tableHeaderBg, paddingVertical: 12, paddingHorizontal: 10 }}>
                <Text style={{ flex: 1.4, color: c.textDim, fontSize: 10, fontWeight: '700', letterSpacing: 1 }}>DESIGN</Text>
                <Text style={{ flex: 0.8, color: c.textDim, fontSize: 10, fontWeight: '700', letterSpacing: 1, textAlign: 'center' }}>PRIX</Text>
                <Text style={{ flex: 0.5, color: c.textDim, fontSize: 10, fontWeight: '700', letterSpacing: 1, textAlign: 'center' }}>QTÉ</Text>
                <Text style={{ flex: 0.9, color: c.textDim, fontSize: 10, fontWeight: '700', letterSpacing: 1, textAlign: 'center' }}>MONTANT</Text>
                <Text style={{ width: 70, color: c.textDim, fontSize: 10, fontWeight: '700', letterSpacing: 1, textAlign: 'center' }}>ACTIONS</Text>
              </View>

              {/* Rows */}
              {data.map((item, idx) => {
                const prixNum = Number(item.prix);
                const qteNum = Number(item.quantite);
                const montant = prixNum * qteNum;
                return (
                  <View key={item.numProduit.toString()} style={{
                    flexDirection: 'row', alignItems: 'center',
                    backgroundColor: idx % 2 === 0 ? c.tableRowEven : c.tableRowOdd,
                    paddingVertical: 12, paddingHorizontal: 10,
                    borderBottomWidth: 1, borderBottomColor: c.border,
                  }}>
                    <Text numberOfLines={1} style={{ flex: 1.4, color: c.textBright, fontSize: 13, fontWeight: '600' }}>
                      {item.design}
                    </Text>
                    <Text style={{ flex: 0.8, color: '#e91e8c', fontSize: 13, fontWeight: '700', textAlign: 'center' }}>
                      {prixNum.toFixed(0)}
                    </Text>
                    <Text style={{ flex: 0.5, color: c.textBright, fontSize: 13, fontWeight: '600', textAlign: 'center' }}>
                      {qteNum}
                    </Text>
                    <Text style={{ flex: 0.9, color: '#be185d', fontSize: 13, fontWeight: '800', textAlign: 'center' }}>
                      {montant.toFixed(0)}
                    </Text>
                    <View style={{ width: 70, flexDirection: 'row', justifyContent: 'center', gap: 8 }}>
                      <Pressable onPress={() => openEditModal(item)} style={{ padding: 6 }}>
                        <Edit size={18} color="#3b82f6" />
                      </Pressable>
                      <Pressable onPress={() => confirmDelete(item.numProduit)} style={{ padding: 6 }}>
                        <Trash2 size={18} color="#ef4444" />
                      </Pressable>
                    </View>
                  </View>
                );
              })}

              {/* Spacer to push footer to bottom */}
              <View style={{ flex: 1 }} />

              {/* Table Footer: Stats — always at bottom */}
              <View style={{ flexDirection: 'row', backgroundColor: c.tableHeaderBg, paddingVertical: 14, paddingHorizontal: 12 }}>
                <View style={{ flex: 1, alignItems: 'center' }}>
                  <Text style={{ color: c.textDim, fontSize: 10, fontWeight: '700', letterSpacing: 1, marginBottom: 2 }}>TOTAL</Text>
                  <Text style={{ color: '#e91e8c', fontWeight: '800', fontSize: 16 }}>{totalMontant.toFixed(0)}</Text>
                </View>
                <View style={{ width: 1, backgroundColor: c.border, alignSelf: 'stretch' }} />
                <View style={{ flex: 1, alignItems: 'center' }}>
                  <Text style={{ color: c.textDim, fontSize: 10, fontWeight: '700', letterSpacing: 1, marginBottom: 2 }}>MIN</Text>
                  <Text style={{ color: c.textBright, fontWeight: '800', fontSize: 16 }}>{minMontant.toFixed(0)}</Text>
                </View>
                <View style={{ width: 1, backgroundColor: c.border, alignSelf: 'stretch' }} />
                <View style={{ flex: 1, alignItems: 'center' }}>
                  <Text style={{ color: c.textDim, fontSize: 10, fontWeight: '700', letterSpacing: 1, marginBottom: 2 }}>MAX</Text>
                  <Text style={{ color: c.textBright, fontWeight: '800', fontSize: 16 }}>{maxMontant.toFixed(0)}</Text>
                </View>
              </View>
            </View>
          </ScrollView>
        </View>
      )}

      {renderFormModal(showAddModal, () => setShowAddModal(false), 'Nouveau Produit', newDesign, setNewDesign, newPrix, setNewPrix, newQuantite, setNewQuantite, addLoading, handleAddSave, 'Enregistrer')}
      {renderFormModal(showEditModal, () => setShowEditModal(false), 'Modifier Produit', editDesign, setEditDesign, editPrix, setEditPrix, editQuantite, setEditQuantite, editLoading, handleEditSave, 'Mettre à jour')}

      <AlertDialog isOpen={deleteDialogOpen} onClose={() => setDeleteDialogOpen(false)} leastDestructiveRef={cancelRef}>
        <AlertDialogBackdrop />
        <AlertDialogContent style={{ backgroundColor: '#ffffff', borderColor: c.border, borderWidth: 1, borderRadius: 20 }}>
          <AlertDialogHeader>
            <Heading size="lg" style={{ color: c.textBright }}>Supprimer ?</Heading>
          </AlertDialogHeader>
          <AlertDialogBody>
            <Text style={{ color: c.textDim }}>Voulez-vous vraiment supprimer ce produit ? Cette action est irréversible.</Text>
          </AlertDialogBody>
          <AlertDialogFooter style={{ gap: 12 }}>
            <Button variant="outline" action="secondary" onPress={() => setDeleteDialogOpen(false)} ref={cancelRef}
              style={{ borderColor: c.border, borderRadius: 12 }}>
              <ButtonText style={{ color: c.textDim }}>Annuler</ButtonText>
            </Button>
            <Button variant="solid" action="negative" onPress={handleDeleteConfirmed} style={{ borderRadius: 12 }}>
              <ButtonText>Supprimer</ButtonText>
            </Button>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </View>
  );
}
