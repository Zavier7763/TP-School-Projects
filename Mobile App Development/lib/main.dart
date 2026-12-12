import 'package:flutter/material.dart';
import 'package:part_2/screens/create_account_screen.dart';
import 'package:part_2/screens/phone_number_screen.dart';
import 'package:part_2/screens/forgot_password_screen.dart';
import 'package:part_2/screens/home_screen.dart';
import 'package:part_2/screens/login_screen.dart';
import 'package:part_2/screens/setting_screen.dart';
import 'package:part_2/screens/statistics_screen.dart';
import 'package:part_2/screens/add_record_screen.dart';
import 'package:part_2/screens/verification_code_screen.dart';

void main() {
  runApp(MyApp());
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      theme: ThemeData(
        useMaterial3: true,
      ),
      home: LoginScreen(),
      routes: {
        HomeScreen.routeName: (context) => HomeScreen(),
        SettingScreen.routeName: (context) => SettingScreen(),
        StatisticsScreen.routeName: (context) => StatisticsScreen(),
        AddRecordScreen.routeName: (context) => AddRecordScreen(),
        LoginScreen.routeName: (context) => LoginScreen(),  
        ForgotPasswordScreen.routeName: (context) => ForgotPasswordScreen(),
        PhoneNumberScreen.routeName: (context) => PhoneNumberScreen(),
        VerificationCodeScreen.routeName: (context) => VerificationCodeScreen(),
        CreateAccountScreen.routeName: (context) => CreateAccountScreen(),
      },
    );
  }
}

