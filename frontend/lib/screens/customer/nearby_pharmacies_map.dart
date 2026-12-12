import 'package:flutter/material.dart';
import 'package:google_maps_flutter/google_maps_flutter.dart';
import '../../models/medicine.dart';
import '../../models/pharmacy.dart';

class NearbyPharmaciesMap extends StatefulWidget {
  final Medicine medicine;
  final List<Pharmacy> pharmacies;

  const NearbyPharmaciesMap({
    super.key,
    required this.medicine,
    required this.pharmacies,
  });

  @override
  State<NearbyPharmaciesMap> createState() => _NearbyPharmaciesMapState();
}

class _NearbyPharmaciesMapState extends State<NearbyPharmaciesMap> {
  GoogleMapController? _mapController;
  Set<Marker> _markers = {};

  @override
  void initState() {
    super.initState();
    _initMarkers();
  }

  void _initMarkers() {
    _markers = widget.pharmacies.map((pharmacy) {
      return Marker(
        markerId: MarkerId(pharmacy.id),
        position: LatLng(pharmacy.latitude, pharmacy.longitude),
        infoWindow: InfoWindow(
          title: pharmacy.name,
          snippet: pharmacy.address,
        ),
        icon: BitmapDescriptor.defaultMarkerWithHue(BitmapDescriptor.hueGreen),
      );
    }).toSet();

    if (widget.pharmacies.isNotEmpty) {
      _markers.add(
        Marker(
          markerId: const MarkerId('user_location'),
          position: LatLng(widget.pharmacies.first.latitude, widget.pharmacies.first.longitude),
          icon: BitmapDescriptor.defaultMarkerWithHue(BitmapDescriptor.hueBlue),
          infoWindow: const InfoWindow(title: 'Your Location'),
        ),
      );
    }
  }

  @override
  Widget build(BuildContext context) {
    final theme = Theme.of(context);

    if (widget.pharmacies.isEmpty) {
      return Scaffold(
        appBar: AppBar(title: Text('${widget.medicine.brandName} - Map')),
        body: Center(
          child: Column(
            mainAxisAlignment: MainAxisAlignment.center,
            children: [
              Icon(Icons.map, size: 64, color: theme.textTheme.bodySmall?.color),
              const SizedBox(height: 16),
              Text('No pharmacies to display on map'),
            ],
          ),
        ),
      );
    }

    final initialPosition = LatLng(
      widget.pharmacies.first.latitude,
      widget.pharmacies.first.longitude,
    );

    return Scaffold(
      appBar: AppBar(title: Text('${widget.medicine.brandName} - Nearby Pharmacies')),
      body: GoogleMap(
        initialCameraPosition: CameraPosition(
          target: initialPosition,
          zoom: 12,
        ),
        markers: _markers,
        onMapCreated: (controller) => _mapController = controller,
        myLocationEnabled: true,
        myLocationButtonEnabled: true,
        zoomControlsEnabled: true,
        mapType: MapType.normal,
      ),
    );
  }
}