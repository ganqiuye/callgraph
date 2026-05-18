#include <iostream>

void helper_a() {
    std::cout << "helper_a" << std::endl;
}

void helper_b() {
    helper_a();
    std::cout << "helper_b" << std::endl;
}

int process_data(int x) {
    helper_a();
    helper_b();
    return x * 2;
}

int main() {
    int result = process_data(42);
    helper_b();
    return 0;
}
