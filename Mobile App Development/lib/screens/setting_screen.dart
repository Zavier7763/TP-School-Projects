import 'package:flutter/material.dart';
import 'package:part_2/screens/home_screen.dart';
import 'package:part_2/screens/statistics_screen.dart';

class SettingScreen extends StatefulWidget {
  const SettingScreen({super.key});

  static const routeName = '/setting';

  @override
  State<SettingScreen> createState() => SettingScreenState();
}

class SettingScreenState extends State<SettingScreen> {
  //default selected tab index for BottomNavigationBar
  int selectedIndex = 0;
  //default switch state for light/dark mode
  bool isSwitchOn = true;
  //string to store reminder time
  String reminderTime = "";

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
      body: SafeArea(
        child: SingleChildScrollView(
          padding: const EdgeInsets.all(18.0),
          child: Column(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              //"Settings" text
              Container(
                alignment: Alignment.topLeft,
                padding: const EdgeInsets.only(top: 10.0, bottom: 12.0),
                width: double.infinity,
                child: Text(
                  "Settings",
                  style: TextStyle(
                    fontSize: 40.0,
                    fontWeight: FontWeight.bold,
                    color: Color(0xFF06AFBE),
                  ),
                ),
              ),
              // "account settings" text
              Text(
                "Account settings",
                style: TextStyle(
                  fontSize: 28.0,
                  fontWeight: FontWeight.w500,
                  color: Color(0xFF606060),
                ),
              ),
              SizedBox(height: 24.0),
              //password input field
              Container(
                padding: EdgeInsets.symmetric(horizontal: 16, vertical: 6),
                width: 362,
                decoration: BoxDecoration(
                  color: Color(0xFFFFFFFF),
                  borderRadius: BorderRadius.circular(30.0),
                  border: Border.all(color: Color(0xFF36DAD9), width: 3.0),
                ),
                child: TextField(
                  cursorColor: Color(0xFF36DAD9),
                  decoration: InputDecoration(
                    hintText: "Enter new password",
                    hintStyle: TextStyle(
                      fontSize: 28.0,
                      fontWeight: FontWeight.w500,
                      color: Color(0xFF606060),
                    ),
                    border: InputBorder.none,
                  ),
                  style: TextStyle(
                    fontSize: 28.0,
                    fontWeight: FontWeight.w500,
                    color: Color(0xFF606060),
                  ),
                  obscureText: true,
                ),
              ),
              SizedBox(height: 24.0),
              //delete account container
              Container(
                padding: EdgeInsets.symmetric(horizontal: 16, vertical: 10),
                width: 362,
                decoration: BoxDecoration(
                  color: Color(0xFFFFFFFF),
                  borderRadius: BorderRadius.circular(30.0),
                  border: Border.all(color: Color(0xFF36DAD9), width: 3.0),
                ),
                child: Row(
                  children: [
                    Icon(Icons.delete, size: 48.0, color: Color(0xFFDC3545)),
                    SizedBox(width: 40.0),
                    Text(
                      "Delete account",
                      style: TextStyle(
                        fontSize: 28.0,
                        fontWeight: FontWeight.w500,
                        color: Color(0xFF606060),
                      ),
                    ),
                  ],
                ),
              ),
              SizedBox(height: 24.0),
              //light/dark mode container
              Container(
                padding: EdgeInsets.symmetric(horizontal: 16, vertical: 10),
                width: 362,
                decoration: BoxDecoration(
                  color: Color(0xFFFFFFFF),
                  borderRadius: BorderRadius.circular(30.0),
                  border: Border.all(color: Color(0xFF36DAD9), width: 3.0),
                ),
                child: Row(
                  mainAxisAlignment: MainAxisAlignment.spaceBetween,
                  children: [
                    Text(
                      "Light/Dark mode",
                      style: TextStyle(
                        fontSize: 28.0,
                        fontWeight: FontWeight.w500,
                        color: Color(0xFF606060),
                      ),
                    ),
                    //switch widget for toggling light/dark mode
                    Switch(
                      value: isSwitchOn,
                      onChanged: (value) {
                        setState(() {
                          isSwitchOn = value;
                        });
                      },
                      activeTrackColor: Color(0xFF28A745),
                      activeColor: Color(0xFFFFFFFF),
                      inactiveThumbColor: Color(0xFF36DAD9),
                      inactiveTrackColor: Color(0xFFFFFFFF),
                    ),
                  ],
                ),
              ),
              SizedBox(height: 24.0),
              //"notification settings" text
              Text(
                "Notification settings",
                style: TextStyle(
                  fontSize: 28.0,
                  fontWeight: FontWeight.w500,
                  color: Color(0xFF606060),
                ),
              ),
              SizedBox(height: 24.0),
              GestureDetector(
                onTap: () async {
                  TimeOfDay? picked = await showTimePicker(
                    context: context,
                    initialTime: TimeOfDay.now(),
                  );

                  if (picked != null) {
                    setState(() {
                      reminderTime = picked.format(context);
                    });
                  }
                },
                //container for daily reminders
                child: Container(
                  width: 362,
                  padding: EdgeInsets.symmetric(horizontal: 16, vertical: 12),
                  decoration: BoxDecoration(
                    border: Border.all(color: Color(0xFF36DAD9), width: 3),
                    borderRadius: BorderRadius.circular(30),
                  ),
                  child: Row(
                    mainAxisAlignment: MainAxisAlignment.spaceBetween,
                    children: [
                      //"Daily reminders" text
                      Text(
                        "Daily reminders",
                        style: TextStyle(
                          fontSize: 28.0,
                          fontWeight: FontWeight.w500,
                          color: Color(0xFF606060),
                        ),
                      ),
                      //display selected reminder time or "OFF" if not set
                      Text(
                        reminderTime.isEmpty ? "OFF" : reminderTime,
                        style: TextStyle(
                          fontSize: 28.0,
                          fontWeight: FontWeight.w500,
                          color: Color(0xFF606060),
                        ),
                      ),
                    ],
                  ),
                ),
              ),
              SizedBox(height: 12.0),
              if (reminderTime.isNotEmpty)
                Center(
                  //button to clear reminder time
                  child: TextButton(
                    onPressed: () {
                      setState(() {
                        reminderTime = "";
                      });
                    },
                    style: TextButton.styleFrom(
                      foregroundColor: Color(0xFF606060),
                      textStyle: TextStyle(
                        fontSize: 28,
                        fontWeight: FontWeight.w500,
                      ),
                    ),
                    child: Text("Clear time"),
                  ),
                ),
            ],
          ),
        ),
      ),
      // BottomNavigationBar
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
