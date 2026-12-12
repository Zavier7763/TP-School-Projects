import 'package:flutter/material.dart';
import 'package:part_2/widgets/water_record_card.dart';
import 'package:part_2/models/water_record.dart';
import 'package:part_2/screens/setting_screen.dart';
import 'package:part_2/screens/statistics_screen.dart';
import 'package:part_2/screens/add_record_screen.dart';

class HomeScreen extends StatefulWidget {
  const HomeScreen({super.key});

  static const routeName = '/home';

  @override
  State<HomeScreen> createState() => HomeScreenState();
}

class HomeScreenState extends State<HomeScreen> {
  //default selected tab index for BottomNavigationBar
  int selectedIndex = 0;

  //water record data
  List<WaterRecord> waterRecords = [
    WaterRecord(
      date: '4 May 2025',
      litres: '60 Litres',
      description: 'Showering in the evening',
    ),
    WaterRecord(
      date: '4 May 2025',
      litres: '4 Litres',
      description: 'Cooking dinner for family',
    ),
    WaterRecord(
      date: '4 May 2025',
      litres: '60 Litres',
      description: 'Showering in the morning',
    ),
  ];

  //called when user taps BottomNavigationBar
  void onItemTapped(int index) {
    if (index == 0) {
      Navigator.of(context).pushNamed(HomeScreen.routeName);
    } else if (index == 1) {
      Navigator.of(context).pushNamed(StatisticsScreen.routeName);
    } else if (index == 2) {
      Navigator.of(context).pushNamed(SettingScreen.routeName);
    }
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: Color(0xFFF7F8FA),
      body: Container(
        padding: const EdgeInsets.all(18.0),
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.start,
          children: [
            //"Welcome back user!" text
            Container(
              alignment: Alignment.center,
              padding: const EdgeInsets.only(top: 60.0, bottom: 24.0),
              width: double.infinity,
              child: Text(
                "Welcome back user!",
                style: TextStyle(
                  fontSize: 32.0,
                  fontWeight: FontWeight.bold,
                  color: Color(0xFF06AFBE),
                ),
              ),
            ),

            //row with "Add records" and "Filter"
            Row(
              children: [
                //add icon
                TextButton.icon(
                  onPressed: () {
                    Navigator.of(context).pushNamed(AddRecordScreen.routeName);
                  },
                  icon: Icon(Icons.add, size: 32.0, color: Color(0xFF36DAD9)),
                  label: Text(
                    "Add records",
                    style: TextStyle(
                      fontSize: 32.0,
                      fontWeight: FontWeight.w500,
                      color: Color(0xFF606060),
                    ),
                  ),
                  style: TextButton.styleFrom(
                    padding: EdgeInsets.zero,
                    alignment: Alignment.centerLeft,
                  ),
                ),
                SizedBox(width: 60.0),
                //"Filter" text
                Text(
                  "Filter",
                  style: TextStyle(
                    fontSize: 32.0,
                    fontWeight: FontWeight.w500,
                    color: Color(0xFF606060),
                  ),
                ),
              ],
            ),

            //draggable list of water records
            Expanded(
              child: ReorderableListView(
                padding: EdgeInsets.only(top: 16.0),
                //allows containers to be reordered
                onReorder: (oldIndex, newIndex) {
                  setState(() {
                    if (newIndex > oldIndex) {
                      newIndex -= 1;
                    }
                    final item = waterRecords.removeAt(oldIndex);
                    waterRecords.insert(newIndex, item);
                  });
                },
                //loops through the list of records and creates a WaterRecordCard for each
                children: [
                  for (final record in waterRecords)
                    Padding(
                      key: ValueKey(
                        '${record.date}_${record.litres}_${record.description}',
                      ),
                      padding: const EdgeInsets.only(bottom: 16.0),
                      child: WaterRecordCard(
                        date: record.date,
                        litres: record.litres,
                        description: record.description,
                      ),
                    ),
                ],
              ),
            ),
          ],
        ),
      ),

      //BottomNavigationBar
      bottomNavigationBar: BottomNavigationBar(
        currentIndex: selectedIndex,
        onTap: onItemTapped,
        backgroundColor: Color(0xFFF7F8FA),
        selectedItemColor: Color(0xFF36DAD9),
        unselectedItemColor: Color(0xFF36DAD9),
        iconSize: 50,
        selectedLabelStyle: TextStyle(fontSize: 20.0),
        unselectedLabelStyle: TextStyle(fontSize: 20.0),
        items: const [
          BottomNavigationBarItem(icon: Icon(Icons.home), label: 'Home'),
          BottomNavigationBarItem(
            icon: Icon(Icons.bar_chart),
            label: 'Statistics',
          ),
          BottomNavigationBarItem(
            icon: Icon(Icons.settings),
            label: 'Settings',
          ),
        ],
      ),
    );
  }
}
