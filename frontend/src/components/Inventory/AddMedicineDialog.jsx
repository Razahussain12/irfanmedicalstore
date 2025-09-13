import React, { useState, useMemo, useEffect } from 'react';
import {
  Dialog,
  DialogTitle,
  DialogContent,
  DialogActions,
  Button,
  Grid,
  TextField,
  FormControl,
  InputLabel,
  Select,
  MenuItem,
  Typography,
  CircularProgress,
} from '@mui/material';
import { useDispatch } from 'react-redux';
import { addMedicine } from '../../store/slices/medicineSlice';
import { showSnackbar } from '../../store/slices/notificationSlice';

const typePackingPresets = {
  Tablet: {
    hierarchy: ['Box', 'Strip', 'Tablet'],
    baseUnit: 'Tablet',
    defaultConversion: { Box: 10, Strip: 10 },
    packingLabels: ['Strips per Box', 'Tablets per Strip'],
    stockLabels: ['Boxes', 'Strips', 'Tablets'],
    priceUnit: 'tablet',
  },
  Capsule: {
    hierarchy: ['Box', 'Strip', 'Capsule'],
    baseUnit: 'Capsule',
    defaultConversion: { Box: 10, Strip: 10 },
    packingLabels: ['Strips per Box', 'Capsules per Strip'],
    stockLabels: ['Boxes', 'Strips', 'Capsules'],
    priceUnit: 'capsule',
  },
  Syrup: {
    hierarchy: ['Box', 'Bottle', 'ml'],
    baseUnit: 'ml',
    defaultConversion: { Box: 12, Bottle: 100 },
    packingLabels: ['Bottles per Box', 'ml per Bottle'],
    stockLabels: ['Boxes', 'Bottles', 'ml'],
    priceUnit: 'ml',
  },
  Injection: {
    hierarchy: ['Box', 'Vial'],
    baseUnit: 'Vial',
    defaultConversion: { Box: 1 },
    packingLabels: ['Vials per Box'],
    stockLabels: ['Boxes', 'Vials'],
    priceUnit: 'vial',
  },
  Cream: {
    hierarchy: ['Box', 'Tube'],
    baseUnit: 'Tube',
    defaultConversion: { Box: 12 },
    packingLabels: ['Tubes per Box'],
    stockLabels: ['Boxes', 'Tubes'],
    priceUnit: 'tube',
  },
  Drops: {
    hierarchy: ['Box', 'Bottle'],
    baseUnit: 'Bottle',
    defaultConversion: { Box: 24 },
    packingLabels: ['Bottles per Box'],
    stockLabels: ['Boxes', 'Bottles'],
    priceUnit: 'bottle',
  },
  Drip: {
    hierarchy: ['Box', 'Drip'],
    baseUnit: 'Drip',
    defaultConversion: { Box: 10 },
    packingLabels: ['Drips per Box'],
    stockLabels: ['Boxes', 'Drips'],
    priceUnit: 'drip',
  },
  Other: {
    hierarchy: ['Unit'],
    baseUnit: 'Unit',
    defaultConversion: {},
    packingLabels: [],
    stockLabels: ['Units'],
    priceUnit: 'unit',
  },
};

const typeOptions = Object.keys(typePackingPresets);

// FIXED: Only calculate totalBaseUnit from the highest entered level (lowest level should NOT also count)
function calculateTotalBaseUnit(packing, stock) {
  if (!packing || !packing.hierarchy || !packing.baseUnit) return 0;
  // Only use the highest level with a non-zero value
  // For Tablet: if Box is entered, ignore Strip/Tablet direct entry (so no double-count!)
  const levels = packing.hierarchy;
  let total = 0;
  for (let i = 0; i < levels.length; i++) {
    const levelName = levels[i];
    const levelStock = stock?.[levelName] || 0;
    if (levelStock === 0) continue;
    // If a higher level is set, ignore lower level direct entry
    let multiplier = 1;
    for (let j = i; j < levels.length - 1; j++) {
      multiplier *= (packing.conversionFactors?.[levels[j]] || 1);
    }
    total += levelStock * multiplier;
    // If a higher level was set, do NOT add lower levels again
    break;
  }
  return total;
}

// Helper for 2-level types (Cream, Injection, Drops, Drip, etc.)
function getTwoLevelTotal(packing, stock) {
  const [upper, lower] = packing?.hierarchy || [];
  const conversion = packing?.conversionFactors?.[upper] || 1;
  const boxes = stock?.[upper] || 0;
  if (boxes > 0) {
    return boxes * conversion;
  }
  // If boxes is 0, use lower value
  return stock?.[lower] || 0;
}

export default function AddMedicineDialog({ open, onClose }) {
  const dispatch = useDispatch();
  const [saving, setSaving] = useState(false);

  const [form, setForm] = useState({
    name: '',
    medicineType: 'Tablet',
    manufacturer: '',
    supplier: '',
    batchNumber: '',
    expiryDate: '',
    purchasePrice: '',
    sellingPrice: '',
    minStockLevel: 10,
    stock: {},
    packing: typePackingPresets['Tablet'],
  });

  useEffect(() => {
    setForm((prev) => ({
      ...prev,
      packing: {
        hierarchy: [...typePackingPresets[prev.medicineType].hierarchy],
        conversionFactors: { ...typePackingPresets[prev.medicineType].defaultConversion },
        baseUnit: typePackingPresets[prev.medicineType].baseUnit,
      },
      stock: Object.fromEntries(
        typePackingPresets[prev.medicineType].hierarchy.map((h) => [h, 0])
      ),
    }));
    // eslint-disable-next-line
  }, [form.medicineType]);

  const preset = typePackingPresets[form.medicineType] || typePackingPresets['Tablet'];

  const handleTypeChange = (type) => {
    setForm({
      ...form,
      medicineType: type,
      packing: {
        hierarchy: [...typePackingPresets[type].hierarchy],
        conversionFactors: { ...typePackingPresets[type].defaultConversion },
        baseUnit: typePackingPresets[type].baseUnit,
      },
      stock: Object.fromEntries(typePackingPresets[type].hierarchy.map((h) => [h, 0])),
    });
  };

  const handlePackingChange = (level, value) => {
    setForm((prev) => ({
      ...prev,
      packing: {
        ...prev.packing,
        conversionFactors: {
          ...prev.packing.conversionFactors,
          [level]: parseInt(value) || 1,
        },
      },
    }));
  };

  const handleStockChange = (level, value) => {
    // Syrup logic unchanged
    if (form.medicineType === 'Syrup') {
      if (level === 'Box') {
        const boxes = parseInt(value) || 0;
        const bottlesPerBox = form.packing?.conversionFactors?.Box || 1;
        const mlPerBottle = form.packing?.conversionFactors?.Bottle || 1;
        const bottles = boxes * bottlesPerBox;
        const ml = bottles * mlPerBottle;
        setForm((prev) => ({
          ...prev,
          stock: {
            Box: boxes,
            Bottle: bottles,
            ml: ml,
          },
        }));
        return;
      } else if (level === 'Bottle') {
        const bottles = parseInt(value) || 0;
        const mlPerBottle = form.packing?.conversionFactors?.Bottle || 1;
        setForm((prev) => ({
          ...prev,
          stock: {
            ...prev.stock,
            Bottle: bottles,
            ml: bottles * mlPerBottle,
          },
        }));
        return;
      } else if (level === 'ml') {
        setForm((prev) => ({
          ...prev,
          stock: {
            ...prev.stock,
            ml: parseInt(value) || 0,
          },
        }));
        return;
      }
    }

    // For 2-level types (Injection, Cream, Drops, Drip)
    if (
      ['Injection', 'Cream', 'Drops', 'Drip'].includes(form.medicineType)
    ) {
      const [upper, lower] = form.packing?.hierarchy || [];
      if (level === upper) {
        const boxes = parseInt(value) || 0;
        const conversion = form.packing?.conversionFactors?.[upper] || 1;
        setForm((prev) => ({
          ...prev,
          stock: {
            [upper]: boxes,
            [lower]: boxes * conversion,
          },
        }));
        return;
      } else if (level === lower) {
        // If boxes is set, ignore manual lower entry
        const boxVal = form.stock?.[upper] || 0;
        const tubes = parseInt(value) || 0;
        setForm((prev) => ({
          ...prev,
          stock: {
            ...prev.stock,
            [lower]: boxVal > 0 ? boxVal * (form.packing?.conversionFactors?.[upper] || 1) : tubes,
          },
        }));
        return;
      }
    }

    // For other types, just set the value
    setForm((prev) => ({
      ...prev,
      stock: {
        ...prev.stock,
        [level]: parseInt(value) || 0,
      },
    }));
  };

  const handleFieldChange = (field, value) => {
    setForm({ ...form, [field]: value });
  };

  useEffect(() => {
    // For Tablet/Capsule, auto-calculate lower units stock
    if (!['Syrup', 'Injection', 'Cream', 'Drops', 'Drip'].includes(form.medicineType)) {
      // Only calculate from the highest level entered, clear lower units if higher is set
      const levels = form.packing?.hierarchy || [];
      let stock = { ...form.stock };
      // If Box entered, calculate all lower units and ignore user input for lower units
      if (stock[levels[0]] > 0) {
        stock[levels[1]] = stock[levels[0]] * (form.packing?.conversionFactors?.[levels[0]] || 1);
        stock[levels[2]] = stock[levels[1]] * (form.packing?.conversionFactors?.[levels[1]] || 1);
      } else if (stock[levels[1]] > 0) {
        stock[levels[2]] = stock[levels[1]] * (form.packing?.conversionFactors?.[levels[1]] || 1);
      }
      setForm((prev) => ({
        ...prev,
        stock,
      }));
    }
    // eslint-disable-next-line
  }, [
    form.stock?.Box, form.stock?.Strip, form.stock?.Tablet, form.stock?.Capsule,
    form.stock?.Bottle, form.stock?.Vial, form.stock?.Tube, form.stock?.Drip,
    form.stock?.Unit, form.packing
  ]);

  useEffect(() => {
    // Syrup: always recalculate bottles and ml from boxes
    if (form.medicineType === 'Syrup') {
      const boxes = form.stock?.Box || 0;
      const bottlesPerBox = form.packing?.conversionFactors?.Box || 1;
      const mlPerBottle = form.packing?.conversionFactors?.Bottle || 1;
      const bottles = boxes * bottlesPerBox;
      const ml = bottles * mlPerBottle;
      setForm((prev) => ({
        ...prev,
        stock: {
          ...prev.stock,
          Bottle: bottles,
          ml: ml,
        },
      }));
    }
    // For 2-level types: recalculate lower from boxes
    if (['Injection', 'Cream', 'Drops', 'Drip'].includes(form.medicineType)) {
      const [upper, lower] = form.packing?.hierarchy || [];
      const boxes = form.stock?.[upper] || 0;
      const conversion = form.packing?.conversionFactors?.[upper] || 1;
      setForm((prev) => ({
        ...prev,
        stock: {
          ...prev.stock,
          [lower]: boxes > 0 ? boxes * conversion : prev.stock?.[lower] || 0,
        },
      }));
    }
    // eslint-disable-next-line
  }, [
    form.stock?.Box, form.packing?.conversionFactors?.Box, form.packing?.conversionFactors?.Bottle,
    form.stock?.Tube, form.packing?.conversionFactors?.Tube,
    form.stock?.Bottle, form.packing?.conversionFactors?.Bottle,
    form.stock?.Drip, form.packing?.conversionFactors?.Drip
  ]);

  // For Injection, Cream, Drops, Drip show only calculated lower unit (from boxes if entered, else lower unit)
  const getTwoLevelDisplay = () => {
    return getTwoLevelTotal(form.packing, form.stock);
  };

  const totalBaseUnit = useMemo(() => {
    if (['Injection', 'Cream', 'Drops', 'Drip'].includes(form.medicineType)) {
      return getTwoLevelDisplay();
    }
    if (form.medicineType === 'Syrup') {
      return form.stock?.Bottle || 0;
    }
    return calculateTotalBaseUnit(form.packing, form.stock);
  }, [form.packing, form.stock, form.medicineType]);

  const baseUnitLabel =
    form.medicineType === 'Syrup'
      ? 'Bottle'
      : form.packing.baseUnit || 'Unit';

  const handleSave = async () => {
    if (
      !form.name ||
      !form.batchNumber ||
      !form.manufacturer ||
      !form.supplier ||
      !form.expiryDate
    ) {
      dispatch(
        showSnackbar({
          message: 'Please fill all required fields.',
          variant: 'error',
        })
      );
      return;
    }
    setSaving(true);
    try {
      const medicineToSave = { ...form, totalBaseStock: totalBaseUnit };
      await dispatch(addMedicine(medicineToSave)).unwrap();
      dispatch(
        showSnackbar({
          message: 'Medicine added successfully!',
          variant: 'success',
        })
      );
      setForm({
        name: '',
        medicineType: 'Tablet',
        manufacturer: '',
        supplier: '',
        batchNumber: '',
        expiryDate: '',
        purchasePrice: '',
        sellingPrice: '',
        minStockLevel: 10,
        stock: {},
        packing: typePackingPresets['Tablet'],
      });
      onClose();
    } catch (error) {
      dispatch(
        showSnackbar({
          message: error.message || 'Failed to add medicine.',
          variant: 'error',
        })
      );
    } finally {
      setSaving(false);
    }
  };

  return (
    <Dialog open={open} onClose={onClose} fullWidth maxWidth="md">
      <DialogTitle>Add New Medicine</DialogTitle>
      <DialogContent>
        <Grid container spacing={2}>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Name"
              value={form.name}
              onChange={e => handleFieldChange('name', e.target.value)}
              fullWidth
              required
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <FormControl fullWidth>
              <InputLabel>Type</InputLabel>
              <Select
                value={form.medicineType}
                label="Type"
                onChange={e => handleTypeChange(e.target.value)}
              >
                {typeOptions.map(t => (
                  <MenuItem key={t} value={t}>{t}</MenuItem>
                ))}
              </Select>
            </FormControl>
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Manufacturer"
              value={form.manufacturer}
              onChange={e => handleFieldChange('manufacturer', e.target.value)}
              fullWidth
              required
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Supplier"
              value={form.supplier}
              onChange={e => handleFieldChange('supplier', e.target.value)}
              fullWidth
              required
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Batch Number"
              value={form.batchNumber}
              onChange={e => handleFieldChange('batchNumber', e.target.value)}
              fullWidth
              required
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Expiry Date"
              type="date"
              value={form.expiryDate}
              onChange={e => handleFieldChange('expiryDate', e.target.value)}
              fullWidth
              required
              InputLabelProps={{ shrink: true }}
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Purchase Price"
              type="number"
              value={form.purchasePrice}
              onChange={e => handleFieldChange('purchasePrice', e.target.value)}
              fullWidth
              required
            />
          </Grid>
          <Grid item xs={12} sm={6}>
            <TextField
              label="Selling Price"
              type="number"
              value={form.sellingPrice}
              onChange={e => handleFieldChange('sellingPrice', e.target.value)}
              fullWidth
              required
            />
          </Grid>
          {preset.packingLabels.map((label, idx) => (
            <Grid item xs={12} sm={6} key={label}>
              <TextField
                label={label}
                type="number"
                value={form.packing?.conversionFactors?.[preset.hierarchy[idx]] ?? ''}
                onChange={e => handlePackingChange(preset.hierarchy[idx], e.target.value)}
                fullWidth
                required
              />
            </Grid>
          ))}
          {preset.stockLabels.map((label, idx) => (
            <Grid item xs={12} sm={6} key={label}>
              <TextField
                label={`Initial Stock (${label})`}
                type="number"
                value={form.stock?.[preset.hierarchy[idx]] ?? ''}
                onChange={e => handleStockChange(preset.hierarchy[idx], e.target.value)}
                fullWidth
              />
            </Grid>
          ))}
          <Grid item xs={12}>
            {form.medicineType === 'Syrup' && (
              <Typography variant="subtitle2" sx={{ mt: 2 }}>
                Total Bottles: {form.stock?.Bottle || 0} | Total ml: {form.stock?.ml || 0}
              </Typography>
            )}
            {['Injection', 'Cream', 'Drops', 'Drip'].includes(form.medicineType) && (
              <Typography variant="subtitle2" sx={{ mt: 2 }}>
                Total {baseUnitLabel}: {getTwoLevelDisplay()}
              </Typography>
            )}
            {!['Syrup', 'Injection', 'Cream', 'Drops', 'Drip'].includes(form.medicineType) && (
              <Typography variant="subtitle2" sx={{ mt: 2 }}>
                Total {baseUnitLabel}: {totalBaseUnit}
              </Typography>
            )}
          </Grid>
        </Grid>
      </DialogContent>
      <DialogActions>
        <Button onClick={onClose} disabled={saving}>Cancel</Button>
        <Button onClick={handleSave} variant="contained" disabled={saving}>
          {saving ? <CircularProgress size={24} /> : 'Save'}
        </Button>
      </DialogActions>
    </Dialog>
  );
}